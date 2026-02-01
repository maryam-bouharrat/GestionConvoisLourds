import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { ActionDemande } from './ActionDemande';
import { Demande } from './Demande.entity'; // Assurez-vous que le chemin est correct
@Entity({ name: 'Users' })
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    username!: string;

    @Column()
    password!: string;

    @Column({ unique: true })
    email!: string;

    @Column()
    firstName!: string;

    @Column()
    lastName!: string;

    @Column()
    mobile!: string;

    @Column()
    address!: string;

    @Column({ nullable: true })
    profile?: string;
    
    @Column({ default: "pending" })
    status!: string;
   
    @Column()
    createdAt!: Date;

    @Column({ default: "demandeur" })
    role!: string;  // Ajout du champ rôle

    @OneToMany(() => Demande, demande => demande.user)
    demandes!: Demande[];

    @OneToMany(() => ActionDemande, actionDemande => actionDemande.user)
    actions!: ActionDemande[];
}
