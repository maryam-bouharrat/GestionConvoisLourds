import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User.entity';
import { Demande } from './Demande.entity';

@Entity({ name: 'notification' })
export class Notification {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    message!: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'sender_id' })
    sender!: User;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'recipient_id' })
    recipient!: User;

    @ManyToOne(() => Demande)
    @JoinColumn({ name: 'demande_id' })
    demande!: Demande;

    @Column({ type: 'boolean', default: false })
    is_read!: boolean;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    created_at!: Date;

    @Column({ type: 'text', nullable: true })
    commentaire!: string;  // Ajout du champ commentaire

    @Column({ type: 'text', nullable: true })
    motif_texte!: string;  // Ajout du champ pour le motif texte

    @Column({ type: 'text', nullable: true })
    motif_pdf!: string;  // Ajout du champ pour le fichier PDF
}
