import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './User.entity';
import { DemandeEtat } from './DemandeEtat.entity';
import { Itineraire } from './Itineraire.entity';
import { ActionDemande } from './ActionDemande'; // Assurez-vous que le chemin est correct

@Entity({ name: 'demande' })
export class Demande {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, user => user.demandes)
    @JoinColumn({ name: 'user_id' })
    user!: User;

    @ManyToOne(() => DemandeEtat, etat => etat.demandes)
    @JoinColumn({ name: 'etat_id' })
    etat!: DemandeEtat;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    date_creation!: Date;

    @ManyToOne(() => Itineraire, itineraire => itineraire.demandes, { nullable: true }) // Add this relation
    @JoinColumn({ name: 'id_itineraire' })
    itineraire?: Itineraire;

    @Column({ type: 'timestamp', nullable: true })
    date_validation?: Date;

    @Column({ type: 'timestamp', nullable: true })
    date_rejet?: Date;

    @Column()
    matricule_remorque!: string;

    @Column()
    nombre_essieux_arriere!: number;

    @Column()
    espacement_essieux!: number;
    
    @Column({ nullable: true })
    fiche_technique?: string;
    
    @Column('float')
    poids_total_tonnes!: number;

    @Column('float')
    longueur_m!: number;

    @Column('float')
    largeur_m!: number;

    @Column('float')
    hauteur_m!: number;

    @Column()
    type_operation!: string;

    @Column()
    point_sortie!: string;

    @Column({ type: 'date' })
    date_operation!: Date;

    @Column()
    demandeur!: string;

    @Column()
    telephone!: string;

    @Column()
    email_client!: string;

    @Column()
    nom_societe!: string;

    @OneToMany(() => ActionDemande, actionDemande => actionDemande.demande)
    actions!: ActionDemande[];
    
}
