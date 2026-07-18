import express from 'express';
const router = express.Router();

import  db  from '../db/index.js';
import { usersTable } from '../models/index.js';
import { hashPasswordWithSalt } from '../utils/hash.js';
import {getUserByEmail, insertUser} from '../services/user.service.js'
import  jwt  from 'jsonwebtoken';
import { loginPostRequestBodySchema, SignupPostRequestBodySchema } from '../validation/request.validation.js';
import {createUserToken} from '../utils/token.js';
import { ensureAuthenticated } from '../middleware/auth.middleware.js';
import { eq } from 'drizzle-orm';


router.patch('/',ensureAuthenticated, async function (req,res) {
    const { firstname } = req.body;
    db
    .update(usersTable)
    .set({ firstname })
    .where(eq(usersTable.id, user.id))

    return res.json({ status: "Success"});
})

router.post('/signup', async (req, res) => {
    const validationResult = await SignupPostRequestBodySchema.safeParseAsync(req.body);

    if(validationResult.error) {
        return res.status(400).json({ error: validationResult.error.format()});
    };
    
    const {firstname, lastname,email, password } = validationResult.data;

    const {existingUser} = await getUserByEmail(email);

    if(existingUser) {
        return res
        .status(400)
        .json({ error: `User in this email ${email} already exist`});
    }


    // returns 2 things salt &password
    const {salt, password: hashedPassword} = hashPasswordWithSalt(password);

    // create a new User in Db
    const user = await insertUser(email,firstname,password, salt);

    return res.status(201).json({ data: {userId: user.id}})
});

router.post('/login', async(req, res) => {
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body);

    if(validationResult.error) {
        return res.status(400).json({ error: `User does not exist`});
    }
    
    const { email, password} = validationResult.data;

    const user = await getUserByEmail(email);
    if(!user) {
        return res
        .status(404)
        .json({ error: `User with email ${email} does not exist`});
    };
    const {password: hashedPassword} = hashPasswordWithSalt(password, user.salt);
    if(user.password !== hashedPassword) {
        return res.status(400).json({ errror: `Inavlid Password`});
    }

    const token = await createUserToken({ id: user.id});
    return res.status(200).json({ token })
});
export default router;
