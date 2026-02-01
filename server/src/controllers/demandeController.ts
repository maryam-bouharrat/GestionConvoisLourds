import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Demande } from '../entities/Demande.entity';
import { User } from '../entities/User.entity';
import { DemandeEtat } from '../entities/DemandeEtat.entity';
import { ActionDemande } from '../entities/ActionDemande'; // Assurez-vous que le chemin est correct

import path from 'path';
import * as fs from 'fs';

export const createDemande = async (req: Request, res: Response) => {
  try {
      if (!req.user || !req.user.userId) {
          return res.status(401).json({ message: 'Utilisateur non autorisé' });
      }

      const userRepository = getRepository(User);
      const etatRepository = getRepository(DemandeEtat);
      const demandeRepository = getRepository(Demande);
      const actionDemandeRepository = getRepository(ActionDemande);

      const user = await userRepository.findOne({ where: { id: req.user.userId } });
      if (!user) {
          return res.status(404).json({ message: "Utilisateur non trouvé" });
      }

      const etatInitial = await etatRepository.findOne({ where: { etat: 'Créé' } });
      if (!etatInitial) {
          return res.status(404).json({ message: "État initial 'Créé' non trouvé" });
      }

      const {
          matricule_remorque,
          nombre_essieux_arriere,
          espacement_essieux,
          fiche_technique,
          poids_total_tonnes,
          longueur_m,
          largeur_m,
          hauteur_m,
          type_operation,
          point_sortie,
          date_operation,
          demandeur,
          telephone,
          email_client,
          nom_societe
      } = req.body;

      // Traitement du fichier
      let ficheTechniquePath: string | undefined;
      let filename: string | undefined;

      if (fiche_technique) {
          const base64Data = fiche_technique.replace(/^data:application\/pdf;base64,/, "");
          filename = `fiche_${Date.now()}.pdf`; // Générer un nom de fichier unique
          ficheTechniquePath = path.join(__dirname, '..', 'uploads', filename);
          fs.writeFileSync(ficheTechniquePath, base64Data, 'base64');
      }

      // Création de la nouvelle demande
      const newDemande = demandeRepository.create({
          matricule_remorque,
          nombre_essieux_arriere,
          espacement_essieux,
          fiche_technique: filename, // Utiliser le filename généré ici
          poids_total_tonnes,
          longueur_m,
          largeur_m,
          hauteur_m,
          type_operation,
          point_sortie,
          date_operation,
          demandeur,
          telephone,
          email_client,
          nom_societe,
          user: user,
          etat: etatInitial
      });

      await demandeRepository.save(newDemande);

      // Ajout de l'action dans action_demande
      const newActionDemande = actionDemandeRepository.create({
          demande: newDemande,
          user: user,
          etat: etatInitial,
          date_action: new Date(),
          motif_de_rejet: '' // Updated field name
      });

      await actionDemandeRepository.save(newActionDemande);

      return res.status(201).json(newDemande);
  } catch (error) {
      console.error('Erreur lors de la création de la demande:', error instanceof Error ? error.message : error);
      return res.status(500).json({ message: "Erreur lors de la création de la demande", error });
  }
};

export const getUserDemandes = async (req: Request, res: Response) => {
  try {
    if (!req.user || !req.user.userId) {
        return res.status(401).json({ error: "User not authorized" });
    }

    const userId = req.user.userId;

    // Find demandes where the user ID matches the logged-in user
    const demandes = await getRepository(Demande).find({
        where: { user: { id: userId } }, 
        relations: ["user", "etat"]
    });

    console.log("Fetched demandes:", demandes); // Debugging line

    res.json(demandes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch demandes" });
  }
};

export const getDemandeById = async (req: Request, res: Response) => {
  try {
      const { id } = req.params;

      const demande = await getRepository(Demande).findOne({
          where: { id: Number(id) },
          relations: ['user', 'etat'] // Assurez-vous de charger les relations nécessaires
      });

      if (!demande) {
          return res.status(404).json({ message: 'Demande non trouvée' });
      }

      res.json(demande);
  } catch (error) {
      console.error('Erreur lors de la récupération de la demande:', error);
      res.status(500).json({ message: 'Erreur serveur' });
  }
};

export const getFicheTechnique = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
      const demande = await getRepository(Demande).findOne({ where: { id } });

      if (!demande || !demande.fiche_technique) {
          return res.status(404).send('File not found');
      }

      const filePath = path.resolve(__dirname, '..', 'uploads', demande.fiche_technique);

      console.log('__dirname:', __dirname);
      console.log('filePath:', filePath);

      res.sendFile(filePath);
  } catch (error) {
      console.error('Error fetching file:', error);
      res.status(500).send('Internal Server Error');
  }
};
export const deleteDemande = async (req: Request, res: Response) => {
  try {
      const { id } = req.params;
      const demandeRepository = getRepository(Demande);
      const actionDemandeRepository = getRepository(ActionDemande);

      // Trouver la demande avec ses actions associées
      const demande = await demandeRepository.findOne({ where: { id: Number(id) }, relations: ["actions"] });
      if (!demande) {
          return res.status(404).json({ message: 'Demande non trouvée' });
      }

      // Supprimer les actions associées
      if (demande.actions && demande.actions.length > 0) {
          await actionDemandeRepository.remove(demande.actions);
      }

      // Supprimer la demande
      await demandeRepository.remove(demande);

      return res.status(200).json({ message: 'Demande et ses actions associées supprimées avec succès' });
  } catch (error) {
      console.error('Erreur lors de la suppression de la demande:', error);
      // Effectuer un cast vers 'Error' pour accéder à la propriété 'message'
      if (error instanceof Error) {
          return res.status(500).json({ message: 'Erreur serveur', error: error.message });
      } else {
          return res.status(500).json({ message: 'Erreur serveur', error: 'Unknown error' });
      }
  }
};