import { validateUserToken } from '../utils/token.js'
import jwt from 'jsonwebtoken'
/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */

export function authenticatedMiddleware(req, res, next) {
    
    const authHeader = req.headers['authorization'];

    if(!authHeader) return next();

    if(!authHeader.startsWith("Bearer"))
        return res
            .status(400)
            .json({ error: 'Authorization must start with Bearer'});

    const [_, token] =   authHeader.split(' '); // <Bearer TOKEN>;      
    // validate token
    try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
            next();
} catch (err) {
    // 💡 ADD THIS LOG TO SEE THE TRUE CULPRIT:
    
    return res.status(401).json({ message: 'Invalid or expired token' });
}
};

/**
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 */

export function ensureAuthenticated(req, res, next) {
    // user must be exist?
    if (!req.user || !req.user.id) {
        return res
        .status(401)
        .json({ error: 'You must logged to access this resource'})
    }
    next()
}