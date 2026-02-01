// route.ts
import { Router, Request, Response } from 'express';
import * as controller from '../controllers/appController';
import { registerMail } from '../services/mailer';
import Auth, { localVariables } from '../middleware/auth';
import { Demande } from '../entities/Demande.entity';
import { getRepository } from 'typeorm';
import { createDemande } from '../controllers/demandeController';
import { getUserDemandes } from '../controllers/demandeController';
import { getDemandeById } from '../controllers/demandeController';
import { getFicheTechnique } from '../controllers/demandeController';
import { deleteDemande } from '../controllers/demandeController';
import { ItineraireController } from '../controllers/ItineraireController';
import { getValidatedDemandsByTME } from '../controllers/CaptainController';
import { getDemandeHistory  } from '../controllers/CaptainController';
import { getNotificationsByUser } from '../controllers/notiificationController';
import { markNotificationAsRead } from '../controllers/notiificationController';
import { replyToNotification } from '../controllers/notiificationController';
import multer from 'multer';
import  { getItineraireById } from '../controllers/ItineraireController';
import { rejectCaptainDemand } from '../controllers/CaptainController';
import { validateCaptainDemand } from '../controllers/CaptainController';
import { checkRejectionStatus } from '../controllers/CaptainController';
import { checkRejectionStatusExploi } from '../controllers/exploitationController';
import { getValidatedDemandesByCaptain } from '../controllers/exploitationController';
import {validateDemand} from '../controllers/exploitationController';
import { rejectDemand } from '../controllers/exploitationController';
import { getNotificationById } from '../controllers/notiificationController';
import { markAllAsRead } from '../controllers/notiificationController';
import { getConversationByDemandeId } from '../controllers/notiificationController';
import { getDemandByIdExploitation } from '../controllers/exploitationController';
import * as CaptainController from '../controllers/CaptainController';
import * as exploitationController from '../controllers/exploitationController';
import * as tmeController from '../controllers/tmeController';
import { addinternalUser } from '../controllers/adminController';
import { getSelectedItinerary } from '../controllers/tmeController';
import { getAdminProfile, updateAdminProfile } from '../controllers/adminController';

import { 
    getRegistrationRequests, 
    acceptRegistrationRequest, 
    rejectRegistrationRequest, 
    createUser, 
    getInternalUsers, 
    deleteAdminUser, 
    
} from '../controllers/adminController';  // Adjust the path as needed
import { getValidatedAccounts } from '../controllers/adminController';
import { updateAdminUser } from '../controllers/adminController';

const router = Router();
const itineraireController = new ItineraireController(); // Create an instance of ItineraireController


// Configure Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// Routes




/** POST Methods */
router.post('/register', controller.register);
router.post('/registerMail', registerMail);
router.post('/authenticate', controller.verifyUser, (req: Request, res: Response) => res.end());
router.post('/login', controller.verifyUser, controller.login);
router.post('/demandes', Auth, createDemande);
router.post('/itineraires', itineraireController.create); // Use the instance here
router.post('/notifications/:id/reply', Auth, upload.single('file'), replyToNotification);


/** GET Methods */
router.get('/user/:username', controller.getUser); // Assurez-vous que cette route est correcte
router.get('/generateOTP', controller.verifyUser, localVariables, controller.generateOTP);
router.get('/verifyOTP', controller.verifyUser, controller.verifyOTP);
router.get('/createResetSession', controller.createResetSession);
router.get('/demandes', Auth, getUserDemandes);
router.get('/pendingUsers', Auth, controller.getPendingUsers); // Nouvelle route pour obtenir les utilisateurs en attente
router.get('/demandes/:id', Auth, getDemandeById);
router.get('/demandes/:id/fiche-technique', getFicheTechnique);
router.get('/itineraires', itineraireController.getAll);
router.get('/itineraires/:id', itineraireController.getById);
router.get('/captain/dashboard', Auth, CaptainController.getCaptainDashboard);
router.get('/captain/demands', Auth, CaptainController.getValidatedDemands);
router.get('/captain/demand/:id', Auth, CaptainController.getDemandById);
router.get('/captain/validated-demandes', getValidatedDemandsByTME);
router.get('/captain/demande/:id/history', Auth, CaptainController.getDemandeHistory );
router.get('/itineraire/:id', getItineraireById);
router.get('/captain/demand/:id/check-rejection', checkRejectionStatus);
router.get('/exploitation/validated-demandes', getValidatedDemandesByCaptain);
router.get('/notifications',Auth, getNotificationsByUser);
router.get('/exploitation/notifications', Auth, getNotificationsByUser);
router.get('/exploitation/demand/:id', Auth, CaptainController.getDemandById);
router.get('/exploitation/demande/:id/history', Auth, CaptainController.getDemandeHistory );

router.get('/notifications/:id', Auth,upload.single('file'), getNotificationById);
router.get('/notifications/conversation/:demandeId', Auth, getConversationByDemandeId);
router.get('/exploitation/dashboard', Auth, exploitationController.getExploitationDashboard);
router.get('/exploitation/validated-demandes', Auth, exploitationController.getValidatedDemandsByExploitation);

/** PUT Methods */
router.put('/updateuser', Auth, controller.updateUser);
router.put('/resetPassword', controller.verifyUser, controller.resetPassword);
router.put('/validateUser/:userId', Auth, controller.validateUser); // Nouvelle route pour valider l'utilisateur
router.put('/itineraires/:id', itineraireController.update);
//router.put('/captain/demand/:id/validate', Auth, CaptainController.validateDemand);
//router.put('/captain/demand/:id/reject', Auth, CaptainController.rejectDemand);

router.put('/captain/demand/:id/validate', Auth, validateCaptainDemand);
router.put('/captain/demand/:id/reject', Auth,upload.single('file'), CaptainController.rejectCaptainDemand);

router.put('/exploitation/demand/:id/validate', validateDemand);
router.put('/exploitation/demand/:id/reject',Auth, upload.single('file'), rejectDemand);
router.get('/exploitation/demand/:id/check-rejection', checkRejectionStatusExploi);

router.put('/notifications/:notificationId/read', Auth, markNotificationAsRead);
router.put('/notifications/mark-all-read', markAllAsRead);

router.delete('/demandes/:id', Auth, deleteDemande);
router.delete('/itineraires/:id', itineraireController.delete);



// Routes for TME operations
router.get('/requests', tmeController.getRequests);
router.post('/accept-request/:id',Auth, tmeController.acceptRequest);
router.post('/reject-request',Auth,upload.single('file'), tmeController.rejectRequest);
router.get('/compatible-itineraries/:demandeId', tmeController.getCompatibleItineraries);
router.get('/mapdata/:itineraireId', tmeController.getMapData);
router.get('/validated-requests', Auth,tmeController.getValidatedDemands);
router.get('/selected-itinerary/:id', Auth, tmeController.getSelectedItinerary);

//routes for admin
// Route to fetch registration requests
router.get('/registration-requests', getRegistrationRequests); // Ensure this route is working properly

// Route to accept a registration request
router.post('/accept-request', acceptRegistrationRequest);

// Route to reject a registration request
router.post('/rejectRegistraction-request', rejectRegistrationRequest);

 //get validated requests 
 router.get('/validated-accounts', getValidatedAccounts);

 router.get('/internal-users', getInternalUsers);
 router.post('/add-user', addinternalUser);
 router.delete('/users/:id', deleteAdminUser);
 router.put('/users/:id', updateAdminUser);


export default router;
