import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaFileAlt } from 'react-icons/fa';  // Icons for buttons
import '../styles/DemandeDetails.css'; // Import CSS

export default function DemandeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [demande, setDemande] = useState(null);

    useEffect(() => {
        const fetchDemandeDetails = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/api/demandes/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    }
                });
                setDemande(response.data);
            } catch (error) {
                console.error('Error fetching demande details:', error);
            }
        };
        fetchDemandeDetails();
    }, [id]);

    const getStatus = (etatId) => {
        switch (etatId) {
            case 1:
                return 'Créé';
            case 6:
                return 'Validé';
            case 3:
                return 'Refusé';
            default:
                return 'En cours';
        }
    };

    const getStatusClass = (etatId) => {
        switch (etatId) {
            case 1:
                return 'badge-pending'; // Orange color for 'En cours'
            case 6:
                return 'badge-validated'; // Green color for 'Validé'
            case 7:
                return 'badge-refused'; // Red color for 'Refusé'
            default:
                return 'badge-pending'; // Orange color for 'En cours'
        }
    };

    if (!demande) return <p>Loading...</p>;

    return (
        <div className="demande-details-container">
            <div className="details-header">
                <h1>Voici les détails de la demande sélectionnée</h1>
                <button className="back-button" onClick={() => navigate('/demandes')}>
                    <FaArrowLeft /> Retour à la liste
                </button>
            </div>

            <div className="details-section">
                <div className="section-title">Informations sur le Remorque</div>
                <p><strong>Matricule du remorque:</strong> {demande.matricule_remorque}</p>
                <p><strong>Nombre d'essieux arrière:</strong> {demande.nombre_essieux_arriere}</p>
                <p><strong>Espacement essieux:</strong> {demande.espacement_essieux}</p>
            </div>

            <div className="details-section">
                <div className="section-title">Informations sur le Convoi</div>
                <p><strong>Poids total (tonnes):</strong> {demande.poids_total_tonnes}</p>
                <p><strong>Longueur (m):</strong> {demande.longueur_m}</p>
                <p><strong>Largeur (m):</strong> {demande.largeur_m}</p>
                <p><strong>Hauteur (m):</strong> {demande.hauteur_m}</p>
            </div>

            <div className="details-section">
                <div className="section-title">Détails de l'Opération</div>
                <p><strong>Type d'opération:</strong> {demande.type_operation}</p>
                <p><strong>Point de sortie:</strong> {demande.point_sortie}</p>
                <p><strong>Date de l'opération:</strong> {demande.date_operation}</p>
            </div>

            <div className="details-section">
                <div className="section-title">Contact du Client</div>
                <p><strong>Demandeur:</strong> {demande.demandeur}</p>
                <p><strong>Téléphone:</strong> {demande.telephone}</p>
                <p><strong>Email client:</strong> {demande.email_client}</p>
                <p><strong>Nom de la société:</strong> {demande.nom_societe}</p>
            </div>

            <div className="details-section">
                <div className="section-title">Status</div>
                <p>
                    <strong>Status:</strong> 
                    <span className={`badge ${getStatusClass(demande.etat.id)}`}>
                        {getStatus(demande.etat.id)}
                    </span>
                </p>
            </div>

            {demande.fiche_technique ? (
                <a 
                    href={`http://localhost:8080/api/demandes/${id}/fiche-technique`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="fiche-technique-button"
                >
                    <FaFileAlt /> Voir la fiche technique
                </a>
            ) : (
                <span>Aucune fiche technique disponible</span>
            )}
        </div>
    );
}
