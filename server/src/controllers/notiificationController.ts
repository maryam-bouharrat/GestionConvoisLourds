import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Notification } from '../entities/Notification.entity';
import { User } from '../entities/User.entity';

export const getNotificationsByUser = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;  // Récupérer l'utilisateur connecté

        const notificationRepository = getRepository(Notification);
        const notifications = await notificationRepository.find({
            where: { recipient: { id: userId } },  // Rechercher les notifications pour l'utilisateur connecté
            relations: ['demande', 'sender'],
            order: { created_at: 'DESC' } // Trier les notifications par date de création
        });

        res.status(200).json(notifications);
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server error', error: (error as Error).message });
    }
};
export const getNotificationById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const notificationRepository = getRepository(Notification);

        const notification = await notificationRepository.findOne(id, {
            relations: ['sender', 'recipient', 'demande']
        });

        if (!notification) {
            return res.status(404).json({ message: 'Notification non trouvée' });
        }

        return res.status(200).json(notification);
    } catch (error) {
        console.error('Erreur lors de la récupération de la notification:', error);
        return res.status(500).json({ message: 'Erreur serveur' });
    }
};

export const markNotificationAsRead = async (req: Request, res: Response) => {
    try {
        const { notificationId } = req.params;
        const notificationRepository = getRepository(Notification);

        const notification = await notificationRepository.findOne(notificationId);
        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        notification.is_read = true;
        await notificationRepository.save(notification);

        return res.status(200).json({ message: 'Notification marked as read' });
    } catch (error) {
        console.error('Error marking notification as read:', error);
        return res.status(500).json({ message: 'Server error', error: (error as Error).message });
    }
};
export const replyToNotification = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;  // ID of the original notification
        const { object, message } = req.body;  // Object and message from the form
        const file = req.file;  // Uploaded file
        const userId = req.user?.userId;  // Current user sending the reply

        const notificationRepository = getRepository(Notification);
        const userRepository = getRepository(User);

        // Fetch the user sending the reply
        const user = await userRepository.findOne(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Fetch the original notification to get the recipient and demande_id
        const originalNotification = await notificationRepository.findOne(id, {
            relations: ['sender', 'recipient', 'demande'], // Also fetch the demande
        });

        if (!originalNotification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        // Debugging the demande value
        console.log("Demande in original notification:", originalNotification.demande);

        // Ensure demande exists
        if (!originalNotification.demande) {
            return res.status(400).json({ message: 'Demande ID not found in original notification' });
        }

        // Create a new notification for the reply
        const newNotification = new Notification();
        newNotification.sender = user;  // Current user is the sender
        newNotification.recipient = originalNotification.sender;  // Recipient is the original sender of the notification
        newNotification.message = object;  // Subject of the reply
        newNotification.commentaire = message;  // Reply message
        newNotification.demande = originalNotification.demande;  // Copy demande_id from the original notification

        // If a file was uploaded, save the file path
        if (file) {
            newNotification.motif_pdf = file.path;
        }

        // Save the new notification
        await notificationRepository.save(newNotification);

        return res.status(200).json({ message: 'Reply sent successfully' });
    } catch (error) {
        if (error instanceof Error) {
            return res.status(500).json({ message: 'Server error', error: error.message });
        } else {
            return res.status(500).json({ message: 'Unknown server error' });
        }
    }
};
export const markAllAsRead = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId; // Récupérer l'utilisateur connecté

        if (!userId) {
            return res.status(400).json({ message: 'User ID is missing' });
        }

        const notificationRepository = getRepository(Notification);

        // Marquer toutes les notifications de l'utilisateur connecté comme lues
        await notificationRepository.update({ recipient: { id: userId }, is_read: false }, { is_read: true });

        return res.status(200).json({ message: 'All notifications marked as read' });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: (error as Error).message });
    }
};
export const getConversationByDemandeId = async (req: Request, res: Response) => {
    try {
        const { demandeId } = req.params;
        const notificationRepository = getRepository(Notification);

        // Récupérer toutes les notifications liées à cette demande
        const conversation = await notificationRepository.find({
            where: { demande: { id: demandeId } }, // Filtrer par l'ID de la demande
            relations: ['sender', 'recipient'], // Inclure les informations sur l'expéditeur et le destinataire
            order: { created_at: 'ASC' } // Trier par ordre chronologique
        });

        return res.status(200).json(conversation);
    } catch (error) {
        console.error('Erreur lors de la récupération de la conversation:', error);
        return res.status(500).json({ message: 'Erreur serveur' });
    }
};
