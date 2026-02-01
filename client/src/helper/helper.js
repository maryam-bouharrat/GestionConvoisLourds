// helper.js
import axios from 'axios';
import {jwtDecode} from 'jwt-decode'; // Corrige l'importation de jwtDecode
import { useAuthStore } from '../store/store'; // Ajoutez cette ligne pour importer useAuthStore

axios.defaults.baseURL = process.env.REACT_APP_SERVER_DOMAIN || 'http://localhost:8080';

/** Make API Requests */

/** To get username from Token */
export async function getUsername(){
    const token = localStorage.getItem('token');
    if(!token) return Promise.reject("Cannot find Token");
    let decode = jwtDecode(token);
    return decode;
}


/** authenticate function */
export async function authenticate(username){
    try {
        return await axios.post('/api/authenticate', { username });
    } catch (error) {
        return { error : "Username doesn't exist...!"};
    }
}

/** get User details */
export async function getUser({ username }){
    try {
        const { data } = await axios.get(`/api/user/${username}`);
        return { data };
    } catch (error) {
        return { error: "User not found...!"};
    }
}

/** register user function */
export async function registerUser(credentials){
    try {
        const { data : { msg }, status } = await axios.post(`/api/register`, credentials);

        let { username, email } = credentials;

        /** send email */
        if(status === 201){
            await axios.post('/api/registerMail', { username, userEmail : email, text : msg});
        }

        return Promise.resolve(msg);
    } catch (error) {
        return Promise.reject({ error });
    }
}

/** login function */
export async function verifyPassword({ username, password }){
    try {
        if(username){
            const { data } = await axios.post('/api/login', { username, password });

            // Après une connexion réussie, récupérer les informations de l'utilisateur
            const userData = await getUser({ username: data.username });

            // Mettre à jour le store global avec les informations de l'utilisateur
            const { setUsername, setEmail, setProfileImage } = useAuthStore.getState();
            setUsername(userData.data.username);
            setEmail(userData.data.email);
            setProfileImage(userData.data.profile);

            return Promise.resolve({ data });
        }
    } catch (error) {
        return Promise.reject({ error : "Password doesn't Match...!"});
    }
}

/** update user profile function */
export async function updateUser(response){
    try {
        const token = await localStorage.getItem('token');
        console.log('Token in updateUser:', token);
        console.log('Response in updateUser:', response);
        
        const data = await axios.put('/api/updateuser', response, { headers : { "Authorization" : `Bearer ${token}`}});
        return Promise.resolve({ data });
    } catch (error) {
        console.error('Update error:', error.response ? error.response.data : error.message);
        return Promise.reject({ error : "Couldn't Update Profile...!"});
    }
}
/** generate OTP */
export async function generateOTP(username){
    try {
        const {data : { code }, status } = await axios.get('/api/generateOTP', { params : { username }});

        // send mail with the OTP
        if(status === 201){
            let { data : { email }} = await getUser({ username });
            let text = `Your Password Recovery OTP is ${code}. Verify and recover your password.`;
            await axios.post('/api/registerMail', { username, userEmail: email, text, subject : "Password Recovery OTP"});
        }
        return Promise.resolve(code);
    } catch (error) {
        return Promise.reject({ error });
    }
}

/** verify OTP */
export async function verifyOTP({ username, code }){
    try {
       const { data, status } = await axios.get('/api/verifyOTP', { params : { username, code }});
       return { data, status };
    } catch (error) {
        return Promise.reject(error);
    }
}

/** reset password */
export async function resetPassword({ username, password }){
    try {
        const { data, status } = await axios.put('/api/resetPassword', { username, password });
        return Promise.resolve({ data, status });
    } catch (error) {
        return Promise.reject({ error });
    }
}






//creer demande
export const createDemande = async (demandeData) => {
    const token = localStorage.getItem('token');
    try {
        const response = await axios.post('/api/demandes', demandeData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        console.log('Demande créée avec succès:', response.data);
        return response.data;
    } catch (error) {
        if (error.response) {
            // La requête a été faite et le serveur a répondu avec un code d'état qui n'est pas dans la plage 2xx
            console.error('Erreur lors de la création de la demande:', error.response.data);
        } else if (error.request) {
            // La requête a été faite mais aucune réponse n'a été reçue
            console.error('Erreur: Pas de réponse reçue du serveur', error.request);
        } else {
            // Quelque chose s'est passé lors de la configuration de la requête qui a déclenché une erreur
            console.error('Erreur:', error.message);
        }
        throw error;
    }
};
  //create itineraire 
  export const createItineraire = async (itineraireData) => {
    const token = localStorage.getItem('token');
    try {
        const response = await axios.post('/api/itineraires', itineraireData, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        console.error('Erreur lors de la création de l\'itinéraire:', error);
        throw error;
    }
};
//fetch all itinerairie
// Fetch all itineraries
export const getAllItineraries = async () => {
    const token = localStorage.getItem('token');
    try {
        const response = await axios.get('/api/itineraires', {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        return response.data;
    } catch (error) {
        console.error('Erreur lors de la récupération des itinéraires:', error);
        throw error;
    }
};
