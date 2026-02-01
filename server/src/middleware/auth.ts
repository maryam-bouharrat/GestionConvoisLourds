import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import ENV from '../config'; // Assurez-vous que ce fichier exporte bien JWT_SECRET

interface DecodedToken {
  id: number;
  username: string;
  role: string;
}

    export default async function Auth(req: Request, res: Response, next: NextFunction) {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                console.log('No token provided');
                return res.status(401).json({ error: "No token provided" });
            }

            const token = authHeader.split(" ")[1];
            console.log('Token:', token);

            const decodedToken = jwt.verify(token, ENV.JWT_SECRET) as DecodedToken;
            console.log('Decoded token:', decodedToken);

            if (!decodedToken.id) {
                console.log('Decoded token does not contain user ID');
                return res.status(401).json({ error: "Invalid token" });
            }

            req.user = { userId: decodedToken.id, username: decodedToken.username, role: decodedToken.role };
            console.log('User ID:', req.user?.userId);
            next();
        } catch (error) {
            console.log('Authentication Failed:', error);
            res.status(401).json({ error: "Authentication Failed!" });
        }
    }


export function localVariables(req: Request, res: Response, next: NextFunction) {
    req.app.locals = {
        OTP: null,
        resetSession: false
    };
    next();
}
