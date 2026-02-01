import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Demande } from './Demande.entity';

@Entity({ name: 'demande_etat' })
export class DemandeEtat {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    etat!: string;

    @Column()
    description!: string;

    @OneToMany(() => Demande, demande => demande.etat)
    demandes!: Demande[];
}
