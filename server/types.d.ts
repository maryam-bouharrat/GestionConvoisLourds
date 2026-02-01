import { Request } from 'express';

declare module 'express' {
    interface Request {
        user?: {
            userId: number;
            username: string;
            role: string; // Ajoutez cette ligne pour inclure le rôle
        };
    }
}
