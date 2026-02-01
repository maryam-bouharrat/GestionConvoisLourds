import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { User } from '../entities/User.entity';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ENV from '../config';
import otpGenerator from 'otp-generator';
import { Demande } from '../entities/Demande.entity';

interface DecodedToken {
  userId: number;
  username: string;
  // autres propriétés si nécessaire
}

// Middleware pour vérifier l'utilisateur
export async function verifyUser(req: Request, res: Response, next: Function) {
    try {
        const { username } = req.method === "GET" ? req.query : req.body;

        const user = await getRepository(User).findOne({ where: { username } });
        if (!user) return res.status(404).send({ error: "Utilisateur non trouvé!" });
        next();
    } catch (error) {
        return res.status(500).send({ error: "Erreur d'authentification" });
    }
}

// POST: http://localhost:8080/api/register
export async function register(req: Request, res: Response) {
    try {
        const { username, password, email, firstName, lastName, mobile, address, profile } = req.body;

        const userRepository = getRepository(User);

        // Check if the username or email already exists
        const existUsername = await userRepository.findOne({ where: { username } });
        const existEmail = await userRepository.findOne({ where: { email } });
        
        if (existUsername) return res.status(400).json({ error: "Nom d'utilisateur déjà utilisé" });
        if (existEmail) return res.status(400).json({ error: "Email déjà utilisé" });

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user with the default role as 'demandeur'
        const newUser = userRepository.create({
            username,
            password: hashedPassword,
            profile: profile || '',
            email,
            firstName,
            lastName,
            mobile,
            address,
            role: 'demandeur',  // Default role set to 'demandeur'
            status: 'pending'  // Assuming 'pending' is the default status
        });

        // Save the new user to the database
        await userRepository.save(newUser);

        res.status(201).send({ msg: "Utilisateur enregistré avec succès", user: newUser });
    } catch (error: unknown) {
        res.status(500).send({ error: (error as Error).message || "Une erreur est survenue lors de l'enregistrement" });
    }
}

// POST: http://localhost:8080/api/login
// POST: http://localhost:8080/api/login
export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        const userRepository = getRepository(User);
        const user = await userRepository.findOne({ where: { username } });

        if (!user) {
            return res.status(404).send({ error: 'User not found' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).send({ error: 'Invalid password' });
        }

        if (user.status !== 'validate') {
            return res.status(403).send({ error: 'Account not validated' });
        }

        const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, ENV.JWT_SECRET, { expiresIn: '24h' });

        return res.status(200).send({
            msg: 'Login successful',
            username: user.username,
            token,
            redirectUrl: user.role === 'admin' ? '/admin/dashboard' :user.role === 'tme' ? '/tme/itineraire' : user.role==='captain' ? '/captain/dashboard' : user.role==='exploitation' ? '/exploitation/dashboard':'/demandes'
        });
    } catch (error) {
        return res.status(500).send({ error: (error as Error).message });
    }
};


// GET: http://localhost:8080/api/user/:username
export async function getUser(req: Request, res: Response) {
    const { username } = req.params;

    try {
        const userRepository = getRepository(User);
        if (!username) return res.status(400).send({ error: "Nom d'utilisateur invalide" });

        const user = await userRepository.findOne({ where: { username } });
        if (!user) return res.status(404).send({ error: "Utilisateur non trouvé" });

        const { password, ...rest } = user;
        console.log('User Data:', rest); // Log the user data
        return res.status(200).send(rest);
    } catch (error: unknown) {
        console.error('Error in getUser:', error); // Log any errors
        return res.status(500).send({ error: (error as Error).message || "Impossible de récupérer les données de l'utilisateur" });
    }
}

// PUT: http://localhost:8080/api/updateuser
export async function updateUser(req: Request, res: Response) {
    try {
        const userId = req.user?.userId; // Utilisez l'opérateur optionnel pour éviter les erreurs si req.user est indéfini
        console.log('User ID in updateUser:', userId);
        console.log('Request Body:', req.body);

        if (userId) {
            const userRepository = getRepository(User);
            await userRepository.update(userId, req.body);
            return res.status(200).send({ msg: "Informations mises à jour avec succès" });
        } else {
            return res.status(401).send({ error: "Utilisateur non trouvé!" });
        }
    } catch (error) {
        return res.status(500).send({ error: (error as Error).message });
    }
}


// POST: http://localhost:8080/api/generateOTP
export async function generateOTP(req: Request, res: Response) {
    req.app.locals.OTP = otpGenerator.generate(6, { lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false });
    res.status(201).send({ code: req.app.locals.OTP });
}

// GET: http://localhost:8080/api/verifyOTP
export async function verifyOTP(req: Request, res: Response) {
    const code = req.query.code as string;
    if (!code) {
        return res.status(400).send({ error: "Code invalide" });
    }

    if (parseInt(req.app.locals.OTP) === parseInt(code)) {
        req.app.locals.OTP = null;
        req.app.locals.resetSession = true;
        return res.status(201).send({ msg: 'Vérification réussie!' });
    }
    return res.status(400).send({ error: "OTP invalide" });
}

// GET: http://localhost:8080/api/createResetSession
export async function createResetSession(req: Request, res: Response) {
    if (req.app.locals.resetSession) {
        return res.status(201).send({ flag: req.app.locals.resetSession });
    }
    return res.status(440).send({ error: "Session expirée!" });
}

// PUT: http://localhost:8080/api/resetPassword
export async function resetPassword(req: Request, res: Response) {
    try {
        if (!req.app.locals.resetSession) {
            return res.status(440).send({ error: "Session expirée!" });
        }

        const { username, password } = req.body;

        const userRepository = getRepository(User);
        const user = await userRepository.findOne({ where: { username } });
        if (!user) return res.status(404).send({ error: "Nom d'utilisateur non trouvé" });

        const hashedPassword = await bcrypt.hash(password, 10);
        await userRepository.update(user.id, { password: hashedPassword });

        req.app.locals.resetSession = false;
        return res.status(200).send({ msg: "Mot de passe mis à jour avec succès!" });
    } catch (error: unknown) {
        return res.status(500).send({ error: (error as Error).message });
    }
}
//fonction validate user
export const validateUser = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        const userRepository = getRepository(User);
        const user = await userRepository.findOne(userId);

        if (!user) {
            return res.status(404).send({ error: 'User not found' });
        }

        user.status = 'validate';
        await userRepository.save(user);

        return res.status(200).send({ msg: 'User validated successfully' });
    } catch (error) {
        return res.status(500).send({ error: (error as Error).message });
    }
};

//get pneding users 
export const getPendingUsers = async (req: Request, res: Response) => {
    try {
        const userRepository = getRepository(User);
        const pendingUsers = await userRepository.find({ where: { status: 'pending' } });

        return res.status(200).send(pendingUsers);
    } catch (error) {
        return res.status(500).send({ error: (error as Error).message });
    }
};

export const getDemandes = async (req: Request, res: Response) => {
    try {
        const demandes = await getRepository(Demande).find({ relations: ["user", "etat"] });
        res.json(demandes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch demandes" });
    }
};