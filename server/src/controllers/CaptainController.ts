import { Request, Response } from 'express';
import { getRepository } from 'typeorm';
import { Demande } from '../entities/Demande.entity';
import { ActionDemande } from '../entities/ActionDemande';
import { DemandeEtat } from '../entities/DemandeEtat.entity';
import { User } from '../entities/User.entity';
import multer from 'multer';
import { Notification } from '../entities/Notification.entity';  // Import Notification entity



// Fetch statistics for the captain's dashboard
interface MonthlyCounts {
  [key: string]: {
      accepted: number;
      rejected: number;
  };
}

interface PointSortieCounts {
  [key: string]: number;
}

export const getCaptainDashboard = async (req: Request, res: Response) => {
    try {
        const year = req.query.year ? parseInt(req.query.year as string, 10) : new Date().getFullYear();
  
        // Fetch the total number of demands
        const totalDemands = await getRepository(Demande).count();
  
        // Fetch ongoing demands where etat_id is 2, 4, 5, or 7
        const ongoingDemands = await getRepository(Demande).count({
            where: [
                { etat: { id: 2 } }, 
                { etat: { id: 4 } }, 
                { etat: { id: 5 } }, 
                { etat: { id: 7 } }
            ]
        });
  
        // Fetch demands validated by exploitation (etat_id = 6)
        const validatedDemands = await getRepository(Demande).count({
            where: { etat: { id: 6 } }
        });
  
        // Fetch rejected demands (etat_id = 3)
        const rejectedDemands = await getRepository(Demande).count({
            where: { etat: { id: 3 } }
        });
  
        // Fetch monthly demand counts for the selected year
        const monthlyDemandCounts = await getRepository(Demande)
            .createQueryBuilder("demande")
            .select("DATE_TRUNC('month', demande.date_creation)", "month")
            .addSelect("COUNT(demande.id)", "count")
            .where("EXTRACT(YEAR FROM demande.date_creation) = :year", { year })
            .groupBy("DATE_TRUNC('month', demande.date_creation)")
            .orderBy("DATE_TRUNC('month', demande.date_creation)")
            .getRawMany();
  
        const monthlyCounts: { [key: string]: number } = {};
        monthlyDemandCounts.forEach((item: any) => {
            const month = new Date(item.month).toLocaleString('default', { month: 'long' });
            monthlyCounts[month] = parseInt(item.count, 10);
        });
  
        // Prepare data for "Analyse par Point de Sortie"
        const pointSortieCounts = await getRepository(Demande)
            .createQueryBuilder("demande")
            .select("demande.point_sortie", "point_sortie")
            .addSelect("COUNT(demande.id)", "count")
            .groupBy("demande.point_sortie")
            .orderBy("count", "DESC")
            .getRawMany();
  
        const pointSortieData: { [key: string]: number } = {};
        pointSortieCounts.forEach((item: any) => {
            pointSortieData[item.point_sortie] = parseInt(item.count, 10);
        });
  
        // Return the dashboard data
        return res.status(200).json({
            totalDemands,
            ongoingDemands,
            validatedDemands,
            rejectedDemands,
            monthlyDemandCounts: monthlyCounts,
            pointSortieCounts: pointSortieData,
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        return res.status(500).json({ message: 'Error fetching dashboard data' });
    }
  };
//get validate demnde
export const getValidatedDemands = async (req: Request, res: Response) => {
  try {
      const validatedDemands = await getRepository(Demande).find({ where: { etat_id: 2 } });
      return res.status(200).json(validatedDemands);
  } catch (error) {
      console.error('Error fetching validated demands:', error);
      return res.status(500).json({ message: 'Error fetching validated demands' });
  }
};


// Fetch specific demand details
export const getDemandById = async (req: Request, res: Response) => {
  try {
      const { id } = req.params;

      const demand = await getRepository(Demande).findOne({
          where: { id: Number(id) },
          relations: ['user', 'etat', 'itineraire', 'actions'], // Ensure you're loading all related entities here
      });

      if (!demand) {
          return res.status(404).json({ message: 'Demand not found' });
      }

      return res.status(200).json(demand);
  } catch (error) {
      console.error('Error fetching demand details:', error);
      return res.status(500).json({ message: 'Error fetching demand details' });
  }
};


  export const getValidatedDemandsByTME = async (req: Request, res: Response) => {
    try {
        const validatedDemands = await getRepository(Demande)
            .createQueryBuilder('demande')
            .leftJoinAndSelect('demande.actions', 'actions')
            .leftJoinAndSelect('actions.user', 'user')
            .leftJoinAndSelect('actions.etat', 'etat')
            .where('demande.etat = :etat', { etat: 2 })
            .getMany();

        return res.status(200).json(validatedDemands);
    } catch (error) {
        console.error('Error fetching validated demands:', error);
        return res.status(500).json({ message: 'Error fetching validated demands' });
    }
};
export const getDemandeHistory = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
  
        // Fetch the history of actions for the specified demande
        const history = await getRepository(ActionDemande)
        .createQueryBuilder('action')
        .leftJoinAndSelect('action.user', 'user')
        .leftJoinAndSelect('action.etat', 'etat')  // Ensure this line is present
        .where('action.demandeId = :id', { id })
        .orderBy('action.date_action', 'ASC')
        .getMany();
  
        // Map the data to include etat_id and etat description
        const detailedHistory = history.map(action => ({
            date_action: action.date_action,
            etat_id: action.etat?.id || null,
            motif_de_rejet: action.motif_de_rejet,
            motif_file: action.motif_file
        }));
  
        return res.status(200).json(detailedHistory);
    } catch (error) {
        console.error('Error fetching demande history:', error);
        return res.status(500).json({ message: 'Error fetching demande history' });
    }
  };
// New API to retrieve the number of demands validated by Captain (etat_id = 4)

export const getDemandsValidatedByCaptain = async (req: Request, res: Response) => {
    try {
        const demandsValidatedByCaptain = await getRepository(Demande).count({
            where: { etat: { id: 4 } }  // Fetch demands where etat_id = 4 (validated by Captain)
        });
        
        return res.status(200).json({ validatedByCaptainCount: demandsValidatedByCaptain });
    } catch (error) {
        console.error('Error fetching demands validated by Captain:', error);
        return res.status(500).json({ message: 'Error fetching demands validated by Captain' });
    }
};
export const validateCaptainDemand = async (req: Request, res: Response) => {
  try {
      const { id } = req.params;
      const { motif_de_rejet } = req.body;
      const userId = req.user?.userId;

      const demandeRepository = getRepository(Demande);
      const actionDemandeRepository = getRepository(ActionDemande);
      const etatRepository = getRepository(DemandeEtat);
      const userRepository = getRepository(User);

      const demande = await demandeRepository.findOne(id);
      if (!demande) {
          return res.status(404).json({ message: 'Demand not found' });
      }

      const newEtat = await etatRepository.findOne(4); // Assuming 4 is the ID for 'Validated by Captain'
      if (!newEtat) {
          return res.status(404).json({ message: 'State not found' });
      }
      demande.etat = newEtat;
      await demandeRepository.save(demande);

      const user = await userRepository.findOne(userId);
      if (!user) {
          return res.status(404).json({ message: 'User not found' });
      }

      const action = new ActionDemande();
      action.demande = demande;
      action.user = user;
      action.etat = newEtat;
      action.date_action = new Date();
      action.motif_de_rejet = motif_de_rejet ;

      await actionDemandeRepository.save(action);

      return res.status(200).json({ message: 'Demand validated successfully' });
  } catch (error) {
      console.error('Error validating demand:', error);
      return res.status(500).json({ message: 'Server error', error: (error as Error).message });
  }
};



const upload = multer({ dest: 'uploads/' });

// Your rejectCaptainDemand function
export const rejectCaptainDemand = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { motif_de_rejet, commentaire } = req.body;  // Récupérer le motif de rejet et le commentaire
        const file = req.file;

        // Vérifiez si l'utilisateur est authentifié
        if (!req.user) {
            return res.status(401).json({ message: 'Utilisateur non authentifié' });
        }

        const userId = req.user.userId;  // Assurez-vous que 'req.user' contient 'userId'

        const demandeRepository = getRepository(Demande);
        const actionDemandeRepository = getRepository(ActionDemande);
        const etatRepository = getRepository(DemandeEtat);
        const userRepository = getRepository(User);
        const notificationRepository = getRepository(Notification);

        // Trouver la demande par id
        const demande = await demandeRepository.findOne(id, { relations: ['user'] });
        if (!demande) {
            return res.status(404).json({ message: 'Demande non trouvée' });
        }

        // Trouver l'utilisateur connecté (Exploitant qui rejette la demande)
        const sender = await userRepository.findOne(userId);
        if (!sender) {
            return res.status(404).json({ message: 'Utilisateur connecté non trouvé' });
        }

        // Trouver l'état de rejet (etat_id=7)
        const rejectEtat = await etatRepository.findOne(5);
        if (!rejectEtat) {
            return res.status(404).json({ message: 'État de rejet non trouvé' });
        }

        // Trouver le capitaine qui a validé la demande (etat_id=4)
        const actionEtat4 = await actionDemandeRepository.findOne({
            where: { demande: { id }, etat: { id: 2 } },
            relations: ['user'],  // Inclure l'utilisateur qui a validé
        });
        if (!actionEtat4 || !actionEtat4.user) {
            return res.status(404).json({ message: "tme ayant validé la demande non trouvé" });
        }
        const recipient = actionEtat4.user;  // Capitaine qui a validé la demande

        // Ajouter une entrée dans ActionDemande avec etat_id=7 (rejet par Exploitation)
        const action = new ActionDemande();
        action.demande = demande;
        action.user = sender;  // Utilisateur connecté (Exploitant)
        action.etat = rejectEtat;
        action.date_action = new Date();

        if (motif_de_rejet) {
            action.motif_de_rejet = motif_de_rejet;
        }

        if (file) {
            action.motif_file = file.path;  // Sauvegarder le chemin du fichier
        }

        await actionDemandeRepository.save(action);

        // Créer une notification pour le capitaine
        const notification = new Notification();
        notification.message = `La demande #${demande.id} a été rejetée par le capitaine.`;
        notification.sender = sender;  // Utilisateur connecté (Exploitant)
        notification.recipient = recipient;  // Capitaine qui a validé la demande
        notification.demande = demande;
        notification.motif_texte = motif_de_rejet || 'Aucun motif fourni';  // Ajouter le texte du motif
        notification.commentaire = commentaire || 'La demande que vous avez validée a été rejetée par le capitaine.';
        notification.motif_pdf = file ? file.path : 'null';  // Ajouter le fichier PDF si disponible

        await notificationRepository.save(notification);

        return res.status(200).json({ message: 'Demande rejetée avec succès' });
    } catch (error) {
        console.error('Erreur lors du rejet de la demande:', error);
        return res.status(500).json({ message: 'Erreur serveur', error: (error as Error).message });
    }
};

// In your controller (e.g., captainController.js)
export const checkRejectionStatus = async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const actionDemandeRepository = getRepository(ActionDemande);

        const rejectionAction = await actionDemandeRepository.findOne({
            where: {
                demande: { id: Number(id) },
                etat: { id: 5 } // Assuming that 5 is the ID for a rejection state
            }
        });

        if (rejectionAction) {
            return res.json({ isRejected: true });
        } else {
            return res.json({ isRejected: false });
        }
    } catch (error) {
        console.error('Error while checking rejection status:', error);
        return res.status(500).json({ error: 'An error occurred while checking the rejection status.' });
    }
};
