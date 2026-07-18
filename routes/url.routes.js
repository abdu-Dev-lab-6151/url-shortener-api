import express from 'express';
import { shortenPostRequestBodySchema } from '../validation/request.validation.js';
import { db } from '../db/index.js';
import { urlsTable } from '../models/index.js';
import { nanoid } from 'nanoid';
import { ensureAuthenticated } from '../middleware/auth.middleware.js'
import { insertURLS } from '../services/url.service.js';
import { and, eq } from 'drizzle-orm';
import { url } from 'node:inspector';

const router = express.Router();



router.post('/shorten', ensureAuthenticated, async (req, res) => {
    try {
        // for validation;
    const validationResult = await shortenPostRequestBodySchema
    .safeParseAsync(req.body);

    if(validationResult.error) {
        return res
        .status(400)
        .json({ error: validationResult.error})
    }
    // if the validation is succsseful
    const { url, code } = validationResult.data;
    const shortCode = code ?? nanoid(6);
    const userId = req.user.id;

    const result = await insertURLS(shortCode, url,userId);

        return res.status(201).json({ 
        id: result.id, 
        shortCode: result.shortCode, 
        targetURL: result.targetURL
    });
    } catch (error) {
        console.error("Database or Server Error:", error); 

        return res.status(500).json({ error : 'Internal Server Error'})
    }
});

// hey db from this particular Table
// give me all Urls created by particular user
router.get('/codes', ensureAuthenticated, async function(req, res) {
    // codes -> select everyThing
    const codes = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.userId, req.user.id))

    return res.json({ codes });
})

router.delete('/:id', authenticatedMiddleware, async function (req, res) {
    const id = req.params.id;
    await db
    .delete(urlsTable)
    .where(and(eq(urlsTable.id, id), eq(urlsTable.userId, req.user.id))).returning({ deletedId: urlsTable.id }); // the user id must be your id
    if (deletedRows.length === 0) {
        return res.status(404).json({ error: "ሊንኩ አልተገኘም ወይም ለማጥፋት ፈቃድ የለዎትም" });
    }
    return res.status(200).json({ deleted: true, id: deletedRows[0].deletedId});
})
// eq(urlsTable.userId, req.user.id -> if this userId not your Id you are not able to delete

router.get('/:shortCode', async function(req, res) {

    const code = req.params.shortCode;
    const [result] = await db
    .select({
        targetURL: urlsTable.targetURL,
    })
    .from(urlsTable)
    .where(eq(urlsTable.shortCode, code))

    if(!result) {
        return res.status(404).json({ error: 'Inavlid URL'});
    }

    return res.redirect(result.targetURL);
});


export default router;