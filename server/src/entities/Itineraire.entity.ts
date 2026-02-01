import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Demande } from './Demande.entity';

@Entity({ name: 'itineraire' })
export class Itineraire {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    type_flux!: string;

    @Column()
    capacite!: number;

    @Column('float')
    largeur!: number;

    @Column("int", { array: true })
    troncons!: number[]; // Array of GID values

    @OneToMany(() => Demande, demande => demande.itineraire)
    demandes!: Demande[];
}
