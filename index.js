import 'dotenv/config';
import express from 'express';
import userRouter from './routes/users.route.js';
import { authenticatedMiddleware } from './middleware/auth.middleware.js';
import urlRouter from './routes/url.routes.js';
const app = express();
const PORT = process.env.PORT ?? 3000;


app.use(express.json());
app.use(authenticatedMiddleware)
app.get('/', (req, res) => {
    return res.json({ status: 'Server is Up and Running...'});
});


app.use('/user', userRouter);
app.use(urlRouter);

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));