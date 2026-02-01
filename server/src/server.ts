import 'reflect-metadata';
import express from 'express';
import { createConnection } from 'typeorm';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8080;

// Augmenter la taille limite du corps de la requête
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(cors());
app.use(morgan('tiny'));

// Servir les fichiers statiques depuis le répertoire "uploads"
// Assurez-vous que ce chemin correspond bien au chemin absolu vers le dossier "uploads"
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

// Importer et utiliser vos routes
import router from './router/route';
app.use('/api', router);

// Créer la connexion à la base de données et démarrer le serveur
createConnection()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch(error => console.log('Database connection error:', error));
