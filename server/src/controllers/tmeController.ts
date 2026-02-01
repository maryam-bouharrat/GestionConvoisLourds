import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Demande } from '../entities/Demande.entity';
import { Itineraire } from '../entities/Itineraire.entity';
import { Reseau } from '../entities/Reseau';
import { DemandeEtat } from '../entities/DemandeEtat.entity';
import { ActionDemande } from '../entities/ActionDemande';
import { User } from '../entities/User.entity';
import { sendRejectionEmail } from '../services/mailer'; // Assume you have a service for sending emails
import fs from 'fs';
import path from 'path';


// Controller for retrieving ongoing requests
export const getRequests = async (req: Request, res: Response) => {
    const demandeRepository = getRepository(Demande);
    try {
        const demandes = await demandeRepository.find({
            where: { etat: { id: 1 } }, // 
            relations: ['itineraire', 'user', 'etat'],
            select: [
                'id', 'date_creation', 'email_client', 'telephone', 'nom_societe', 
                'matricule_remorque', 'espacement_essieux', 'poids_total_tonnes', 
                'longueur_m', 'largeur_m', 'type_operation', 'point_sortie', 
                'etat', 'date_validation', 'date_rejet', 'nombre_essieux_arriere', 
                'hauteur_m','email_client','nom_societe'
            ]
        });

        const demandesFormatted = demandes.map(demande => ({
            id: demande.id,
            demandeur: demande.user?.username,
            date_creation: demande.date_creation,
            email: demande.email_client,
            telephone: demande.telephone,
            societe: demande.nom_societe,
            matricule: demande.matricule_remorque,
            espacement_essieux: demande.espacement_essieux,
            poids_total_tonnes: demande.poids_total_tonnes,
            longueur_m: demande.longueur_m,
            largeur_m: demande.largeur_m,
            type_operation: demande.type_operation,
            point_sortie: demande.point_sortie,
            etat: demande.etat,
            date_validation: demande.date_validation,
            date_rejet: demande.date_rejet,
            hauteur_m: demande.hauteur_m,
            nombre_essieux_arriere: demande.nombre_essieux_arriere,
            email_client:demande.email_client,
            nom_societe:demande.nom_societe

            
        }));

        res.json(demandesFormatted);
    } catch (error) {
        console.error('Error fetching requests:', error);
        res.status(500).json({ message: 'Error fetching requests' });
    }
};

// Controller for approving a request
export const acceptRequest = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { itineraire_id } = req.body;

    // Debugging logs
    console.log("Request params:", req.params);
    console.log("Request body:", req.body);

    const demandeRepository = getRepository(Demande);
    const itineraireRepository = getRepository(Itineraire);
    const demandeEtatRepository = getRepository(DemandeEtat);
    const actionDemandeRepository = getRepository(ActionDemande);
    const userRepository = getRepository(User);

    try {
        // Find the demande by id
        const demande = await demandeRepository.findOne({ where: { id: parseInt(id, 10) } });
        if (!demande) {
            return res.status(404).json({ message: 'Demande not found' });
        }

        // Find the itineraire by itineraire_id
        const itineraire = await itineraireRepository.findOne({ where: { id: parseInt(itineraire_id, 10) } });
        if (!itineraire) {
            return res.status(404).json({ message: 'Itinéraire not found' });
        }

        // Find the validation state 'Validée par TME'
        const etat = await demandeEtatRepository.findOne({ where: { etat: 'Validée par TME' } });
        if (!etat) {
            return res.status(400).json({ message: 'État not found' });
        }

        // Update demande with itineraire and etat
        demande.etat = etat;
        demande.itineraire = itineraire;
        await demandeRepository.save(demande);

        // Retrieve the connected user from req.user
        if (!req.user) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        // Fetch the authenticated user from the database
        const user = await userRepository.findOne({ where: { id: req.user.userId } });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Create a new actionDemande for tracking this operation
        const actionDemande = new ActionDemande();
        actionDemande.demande = demande;
        actionDemande.user = user; // Associate the action with the authenticated user
        actionDemande.etat = etat;
        actionDemande.date_action = new Date();

        await actionDemandeRepository.save(actionDemande);

        res.json({ message: 'Request successfully accepted' });
    } catch (error) {
        console.error('Error accepting request:', error);
        res.status(500).json({ message: 'Error accepting request' });
    }
};
// Controller for rejecting a request


export const rejectRequest = async (req: Request, res: Response) => {
    const { id, motif } = req.body;
    const file = req.file;  // The uploaded file

    const demandeRepository = getRepository(Demande);
    const demandeEtatRepository = getRepository(DemandeEtat);
    const actionDemandeRepository = getRepository(ActionDemande);
    const userRepository = getRepository(User);

    try {
        // Step 1: Find the demande by ID
        const demande = await demandeRepository.findOne({ where: { id: parseInt(id, 10) }, relations: ['user'] });
        if (!demande) {
            console.log('Demande not found');
            return res.status(404).json({ message: 'Demande not found' });
        }

        // Step 2: Find the rejected etat (etat_id = 3 or "Rejetée par TME")
        const etat = await demandeEtatRepository.findOne({ where: { etat: 'Rejetée par TME' } });
        if (!etat) {
            console.log('État not found');
            return res.status(400).json({ message: 'État not found' });
        }

        // Step 3: Update the demande with the rejected etat and date_rejet
        demande.etat = etat;
        demande.date_rejet = new Date();
        await demandeRepository.save(demande);

        // Step 4: Add a new entry to ActionDemande for tracking the rejection
        if (!req.user) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const connectedUser = await userRepository.findOne({ where: { id: req.user.userId } });
        if (!connectedUser) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const actionDemande = new ActionDemande();
        actionDemande.demande = demande;
        actionDemande.user = connectedUser;
        actionDemande.etat = etat;
        actionDemande.date_action = new Date();
        actionDemande.motif_de_rejet = motif || null;

        // Step 5: If a file is uploaded, use the file's path (no need to write manually)
        if (file) {
            console.log('File detected:', file);
            actionDemande.motif_file = file.path;  // Use the file's path saved by Multer
            console.log('File saved:', file.path);
        } else {
            console.log('No file uploaded');
        }

        await actionDemandeRepository.save(actionDemande);
        console.log('ActionDemande saved');

        // Step 6: Send an email notification to the demande creator
        const demandeUser = demande.user;
        await sendRejectionEmail(
            demandeUser.email,               // The recipient email
            'Votre demande a été rejetée',    // The subject of the email
            demande.id,                       // The demande ID
            motif || 'Non spécifié',          // The reason for rejection (motif)
            demandeUser.firstName             // The user's first name
        );
        console.log('Email sent to:', demandeUser.email);

        res.json({ message: 'Request successfully rejected' });
    } catch (error) {
        console.error('Error rejecting request:', error);
        res.status(500).json({ message: 'Error rejecting request' });
    }
};

// Controller for fetching compatible itineraries for a request
export const getCompatibleItineraries = async (req: Request, res: Response) => {
    const { demandeId } = req.params;
    const demandeRepository = getRepository(Demande);
    const itineraireRepository = getRepository(Itineraire);

    try {
        const demande = await demandeRepository.findOne({ where: { id: parseInt(demandeId, 10) } });
        if (!demande) {
            return res.status(404).json({ message: 'Demande not found' });
        }

        const itineraries = await itineraireRepository
            .createQueryBuilder('itineraire')
            .where('itineraire.capacite >= :poids', { poids: demande.poids_total_tonnes })
            .andWhere('itineraire.largeur >= :largeur', { largeur: demande.largeur_m })
            .getMany();

        res.json(itineraries);
    } catch (error) {
        console.error('Error fetching compatible itineraries:', error);
        res.status(500).json({ message: 'Error fetching compatible itineraries' });
    }
};

// Controller for fetching map data for an itinerary
export const getMapData = async (req: Request, res: Response) => {
    const { itineraireId } = req.params;
    const itineraireRepository = getRepository(Itineraire);
    const reseauRepository = getRepository(Reseau);

    try {
        const itineraire = await itineraireRepository.findOne({ where: { id: parseInt(itineraireId, 10) } });
        if (!itineraire) {
            return res.status(404).json({ message: 'Itinéraire not found' });
        }

        const troncons = await reseauRepository.findByIds(itineraire.troncons);

        const geojson = {
            type: 'FeatureCollection',
            features: troncons.map((troncon: Reseau) => ({
                type: 'Feature',
                geometry: troncon.geom,
                properties: { site: troncon.site }
            }))
        };

        console.log(JSON.stringify(geojson)); // Add this line to log the response in the console

        res.json(geojson);
    } catch (error) {
        console.error('Error fetching map data:', error);
        res.status(500).json({ message: 'Error fetching map data' });
    }
};

export const getValidatedDemands = async (req: Request, res: Response) => {
    const demandeRepository = getRepository(Demande);
    const actionDemandeRepository = getRepository(ActionDemande);

    try {
        const userId = req.user?.userId; // Assuming the connected user's ID is in req.user

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        // Fetch validated demands where ActionDemande has etat_id = 2 and user_id matches the connected user
        const actionDemandes = await actionDemandeRepository.find({
            where: { user: { id: userId }, etat: { id: 2 } },
            relations: ['demande', 'demande.user', 'demande.etat', 'demande.itineraire']
        });

        // Extracting only the validated demands
        const validatedDemands = actionDemandes.map(actionDemande => actionDemande.demande);

        // Formatting the response if needed
        const formattedDemands = validatedDemands.map(demande => ({
            id: demande.id,
            demandeur: demande.user?.username,
            date_creation: demande.date_creation,
            email: demande.email_client,
            telephone: demande.telephone,
            societe: demande.nom_societe,
            matricule: demande.matricule_remorque,
            espacement_essieux: demande.espacement_essieux,
            poids_total_tonnes: demande.poids_total_tonnes,
            longueur_m: demande.longueur_m,
            largeur_m: demande.largeur_m,
            type_operation: demande.type_operation,
            point_sortie: demande.point_sortie,
            etat: demande.etat?.etat,
            date_validation: demande.date_validation,
            date_rejet: demande.date_rejet,
            hauteur_m: demande.hauteur_m,
            nombre_essieux_arriere: demande.nombre_essieux_arriere
        }));

        res.json(formattedDemands);
    } catch (error) {
        console.error('Error fetching validated demands:', error);
        res.status(500).json({ message: 'Error fetching validated demands' });
    }
};
// Example of fetching the road network and itinerary data
export const getSelectedItinerary = async (req: Request, res: Response) => {
    const demandeId = parseInt(req.params.id, 10);

    try {
        const ItineraireRepository = getRepository(Itineraire);
        const DemandeRepository = getRepository(Demande);

        const demande = await DemandeRepository.findOne({
            where: { id: demandeId },
            relations: ['itineraire'],
        });

        if (!demande || !demande.itineraire) {
            return res.status(404).json({ message: 'Itinéraire not found for this demande' });
        }

        const itinerary = await ItineraireRepository.findOne({
            where: { id: demande.itineraire.id },
        });

        if (!itinerary) {
            return res.status(404).json({ message: 'Itinerary not found' });
        }

        const ReseauRepository = getRepository(Reseau);
        const roadNetwork = await ReseauRepository.findByIds(itinerary.troncons);

        const geojson = {
            type: 'FeatureCollection',
            features: roadNetwork.map((segment) => ({
                type: 'Feature',
                geometry: segment.geom,
                properties: {
                    id: segment.gid,
                    type: 'road',
                },
            })),
        };

        console.log("Itinerary troncons:", itinerary.troncons); // Check troncons on the backend
        res.json({ geojson, troncons: itinerary.troncons });  // Ensure troncons is sent in response
    } catch (error) {
        console.error('Error fetching itinerary:', error);
        res.status(500).json({ message: 'Server error fetching itinerary' });
    }
};
