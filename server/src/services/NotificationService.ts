import { getRepository } from 'typeorm';
import { Notification } from '../entities/Notification.entity';
import { User } from '../entities/User.entity';
import { Demande } from '../entities/Demande.entity';

export class NotificationService {
    static async sendNotification(senderId: number, recipientId: number, demandeId: number, message: string) {
        const notificationRepository = getRepository(Notification);
        const userRepository = getRepository(User);
        const demandeRepository = getRepository(Demande);

        const sender = await userRepository.findOne(senderId);
        const recipient = await userRepository.findOne(recipientId);
        const demande = await demandeRepository.findOne(demandeId);

        if (!sender || !recipient || !demande) {
            throw new Error('Sender, recipient, or demande not found');
        }

        const notification = new Notification();
        notification.sender = sender;
        notification.recipient = recipient;
        notification.demande = demande;
        notification.message = message;
        await notificationRepository.save(notification);
    }

    static async getNotifications(userId: number) {
        const notificationRepository = getRepository(Notification);
        return await notificationRepository.find({
            where: { recipient: { id: userId } },
            relations: ['sender', 'demande'],
            order: { created_at: 'DESC' }
        });
    }
}
