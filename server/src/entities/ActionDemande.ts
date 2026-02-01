import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Demande } from './Demande.entity';
import { User } from './User.entity';
import { DemandeEtat } from './DemandeEtat.entity';

@Entity({name:'action_demande'})
export class ActionDemande {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => Demande, demande => demande.actions)
    demande!: Demande;

    @ManyToOne(() => User, user => user.actions)
    user!: User;

    @ManyToOne(() => DemandeEtat, etat => etat.demandes, { eager: true })
    etat!: DemandeEtat;

    @Column()
    date_action!: Date;

    @Column({ nullable: true })
    motif_de_rejet!: string;

    @Column({ nullable: true })
    motif_file!: string; // Nouveau champ pour le fichier de motif
}
