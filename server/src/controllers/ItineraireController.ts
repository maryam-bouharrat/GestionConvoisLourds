import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Itineraire } from '../entities/Itineraire.entity';

export class ItineraireController {

    // Get all itineraires
    async getAll(req: Request, res: Response) {
        try {
            const itineraires = await getRepository(Itineraire).find();
            res.status(200).json(itineraires);
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la récupération des itinéraires' });
        }
    }

    // Get an itineraire by ID
    async getById(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id, 10);
            const itineraire = await getRepository(Itineraire).findOne(id);
            if (itineraire) {
                res.status(200).json(itineraire);
            } else {
                res.status(404).json({ message: 'Itinéraire non trouvé' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la récupération de l\'itinéraire' });
        }
    }

    // Create a new itineraire
    async create(req: Request, res: Response) {
        try {
            const itineraire = getRepository(Itineraire).create(req.body);
            const savedItineraire = await getRepository(Itineraire).save(itineraire);
            res.status(201).json(savedItineraire);
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la création de l\'itinéraire' });
        }
    }

    // Update an itineraire by ID
    async update(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id, 10);
            const itineraire = await getRepository(Itineraire).findOne(id);
            if (itineraire) {
                getRepository(Itineraire).merge(itineraire, req.body);
                const updatedItineraire = await getRepository(Itineraire).save(itineraire);
                res.status(200).json(updatedItineraire);
            } else {
                res.status(404).json({ message: 'Itinéraire non trouvé' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'itinéraire' });
        }
    }

    // Delete an itineraire by ID
    async delete(req: Request, res: Response) {
        try {
            const id = parseInt(req.params.id, 10);
            const result = await getRepository(Itineraire).delete(id);
            if (result.affected) {
                res.status(204).send(); // No Content
            } else {
                res.status(404).json({ message: 'Itinéraire non trouvé' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Erreur lors de la suppression de l\'itinéraire' });
        }
    }
}

export const getItineraireById = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const itineraire = await getRepository(Itineraire).findOne(id);
        if (!itineraire) {
            return res.status(404).json({ message: 'Itinerary not found' });
        }
        res.json(itineraire);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching itinerary', error });
    }
};