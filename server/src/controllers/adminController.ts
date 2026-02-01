import { getRepository,Not ,In} from 'typeorm';
import { Request, Response } from 'express';
import { User } from '../entities/User.entity';
import bcrypt from 'bcryptjs';
import { RegistrationRequest } from '../entities/RegistrationRequest';
import otpGenerator from 'otp-generator';
import jwt from 'jsonwebtoken';
import ENV from '../config';
import { sendAdminRejectionEmail } from '../services/mailer';
import { sendAccountAcceptanceEmail } from '../services/mailer'; // Import the mailer function
// Function for fetching registration requests
export async function getRegistrationRequests(req: Request, res: Response) {
    const userRepository = getRepository(User);  
    try {
        const pendingUsers = await userRepository.find({
            where: { status: 'pending' },
            select: ['id', 'username', 'email', 'createdAt'], // Include createdAt in the selected fields
        });
        res.json(pendingUsers);
    } catch (error) {
        console.error('Error fetching pending users:', error);
        res.status(500).json({ message: 'Error fetching pending users', error: error });
    }
}
// Function for accepting a registration request

export async function acceptRegistrationRequest(req: Request, res: Response) {
    const { id } = req.body;
    const userRepository = getRepository(User);
  
    try {
      // Find the pending user
      const user = await userRepository.findOne({ where: { id, status: 'pending' } });
      if (!user) {
        return res.status(404).json({ message: 'User not found or already validated' });
      }
  
      // Update the user's status to "validate"
      user.status = 'validate';
      await userRepository.save(user);
  
      // Send the email notifying the user of account acceptance
      await sendAccountAcceptanceEmail(user.email, user.username);
  
      res.json({ message: 'User accepted and notified via email' });
    } catch (error) {
      console.error('Error accepting registration request:', error);
      res.status(500).json({ message: 'Error accepting registration request', error: error });
    }
  }

// Function for rejecting a registration request
export async function rejectRegistrationRequest(req: Request, res: Response) {
    const { id } = req.body;
    const userRepository = getRepository(User);

    try {
        // Find the user by ID
        const user = await userRepository.findOne({ where: { id, status: 'pending' } });
        if (!user) {
            return res.status(404).json({ message: 'User not found or already processed' });
        }

        // Send rejection email
        await sendAdminRejectionEmail(user.email, 'Votre demande a été rejetée', user.id, 'Votre demande d’inscription a été rejetée', user.firstName);

        // Remove the user after rejection
        await userRepository.remove(user);

        res.status(200).json({ message: 'User rejected and removed' });
    } catch (error) {
        res.status(500).json({ message: 'Error rejecting the user', error: error });
    }
}

// Function for creating an internal user
export async function createUser(req: Request, res: Response) {
    const { username, email, password, role } = req.body;  // role is directly a string now

    if (!username || !email || !password || !role) {
        return res.status(400).json({ message: 'Username, email, password, and role are required' });
    }

    const userRepository = getRepository(User);

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User();
        user.username = username;
        user.email = email;
        user.password = hashedPassword;
        user.role = role;  // Directly assigning the role string

        await userRepository.save(user);

        res.json({ message: 'User created successfully' });
    } catch (error) {
        console.error('Error creating user:', error);
        res.status(500).json({ message: 'Error creating user', error: error});
    }
}

// Function for fetching internal users


// Function for deleting an internal user

export async function getValidatedAccounts(req: Request, res: Response) {
    const userRepository = getRepository(User);
  
    try {
      // Fetch users with status "validate" and role "demandeur"
      const validatedAccounts = await userRepository.find({
        where: { status: 'validate', role: 'demandeur' },
        select: ['id', 'username', 'email', 'createdAt'], // Make sure to include 'createdAt'
      });
  
      res.status(200).json(validatedAccounts);
    } catch (error) {
      console.error('Error fetching validated accounts:', error);
      res.status(500).json({ message: 'Error fetching validated accounts' });
    }
  }
  
  export async function getInternalUsers(req: Request, res: Response) {
    const userRepository = getRepository(User);
  
    try {
      const internalUsers = await userRepository.find({
        where: { role: Not(In(['demandeur', 'admin'])) }, // Exclude both 'demandeur' and 'admin'
    });
      res.json(internalUsers);
    } catch (error) {
      res.status(500).json({ error: "Error fetching internal users" });
    }
  }
  

  export const addinternalUser = async (req: Request, res: Response) => {
    try {
      const { firstName, lastName, username, email, password, mobile, address, role } = req.body;
      const userRepository = getRepository(User);
  
      const existingUser = await userRepository.findOne({ where: { username } });
      if (existingUser) {
        return res.status(400).json({ error: 'Username already exists' });
      }
  
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const newUser = userRepository.create({
        firstName,
        lastName,
        username,
        email,
        password: hashedPassword,
        mobile,
        address,
        role,
        status: 'validate', // Setting the status to 'validate' by default
      });
  
      await userRepository.save(newUser);
      return res.status(201).json({ message: 'User added successfully', user: newUser });
    } catch (error) {
      console.error('Error adding user:', error);
      res.status(500).json({ error: 'Failed to add user' });
    }
  };
  export const updateAdminUser = async (req: Request, res: Response) => {
    try {
      const { id } = req.params; // Get the user ID from the request params
      const { username, firstName, lastName, email, password, mobile, address, role } = req.body; // Get the user details from the request body
      
      const userRepository = getRepository(User); // Get the User repository
  
      // Find the user by ID
      let user = await userRepository.findOne({ where: { id } });
      
      if (!user) {
        return res.status(404).json({ message: "Utilisateur non trouvé" });
      }
  
      // Update the user fields if they exist in the request body
      user.username = username || user.username;
      user.firstName = firstName || user.firstName;
      user.lastName = lastName || user.lastName;
      user.email = email || user.email;
      if (password) {
        user.password = await bcrypt.hash(password, 10);  // Hash the password if it's provided
      }
      user.mobile = mobile || user.mobile;
      user.address = address || user.address;
      user.role = role || user.role;
  
      // Save the updated user
      await userRepository.save(user);
  
      return res.status(200).json({ message: "Utilisateur mis à jour avec succès", user });
  
    } catch (error) {
      console.error("Error updating user:", error);
      return res.status(500).json({ message: "Erreur interne du serveur", error: error });
    }
  };
  export const deleteAdminUser = async (req: Request, res: Response) => {
    const { id } = req.params;
  
    const userRepository = getRepository(User);
  
    try {
      // Check if the user exists before deleting
      const user = await userRepository.findOne(id);
  
      if (!user) {
        return res.status(404).json({ message: "Utilisateur non trouvé." });
      }
  
      // Delete the user
      await userRepository.remove(user);
  
      res.status(200).json({ message: "Utilisateur supprimé avec succès." });
    } catch (error) {
      console.error("Erreur lors de la suppression de l'utilisateur:", error);
      res.status(500).json({ error: "Erreur lors de la suppression de l'utilisateur." });
    }
  };

  
  export const getAdminProfile = async (req: Request, res: Response) => {
    try {
      const userRepository = getRepository(User);
  
      // Ensure req.user is defined, and req.user.userId is used to identify the user
      if (!req.user || !req.user.userId) {
        return res.status(400).json({ message: 'Invalid user token.' });
      }
  
      const admin = await userRepository.findOne({ where: { id: req.user.userId } });
  
      if (!admin) {
        return res.status(404).json({ message: "Admin not found" });
      }
  
      res.json(admin);
    } catch (error) {
      res.status(500).json({ message: 'Error fetching admin profile', error: (error as Error).message });
    }
  };
  
  export const updateAdminProfile = async (req: Request, res: Response) => {
    const { username, email, firstName, lastName, mobile, address } = req.body;
    try {
      const userRepository = getRepository(User);
  
      // Ensure req.user is defined
      if (!req.user || !req.user.userId) {
        return res.status(400).json({ message: 'Invalid user token.' });
      }
  
      const admin = await userRepository.findOne({ where: { id: req.user.userId } });
  
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found' });
      }
  
      await userRepository.update(req.user.userId, {
        username,
        email,
        firstName,
        lastName,
        mobile,
        address,
      });
  
      const updatedAdmin = await userRepository.findOne({ where: { id: req.user.userId } });
      res.json(updatedAdmin);
    } catch (error) {
      res.status(500).json({ message: 'Error updating admin profile', error: (error as Error).message });
    }
  };