import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import '../styles/CaptainDemandDetailsComponent.css';
import ConfirmationModal from './captainConfirmationModal';
import CaptainItineraryMapComponent from './CaptainItineraryMapComponent';

const CaptainDemandDetailsComponent = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [demandDetails, setDemandDetails] = useState(null);
    const [history, setHistory] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [actionType, setActionType] = useState('');
    const [isRejected, setIsRejected] = useState(false); // Track rejection status

    useEffect(() => {
        const fetchDemandDetails = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`http://localhost:8080/api/captain/demand/${id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                const sortedHistory = [...response.data.actions].sort((a, b) => new Date(b.date_action) - new Date(a.date_action));
                setDemandDetails(response.data);
                setHistory(sortedHistory);

                // Check if the demand has been rejected
                const rejectionResponse = await axios.get(`http://localhost:8080/api/captain/demand/${id}/check-rejection`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                setIsRejected(rejectionResponse.data.isRejected);

            } catch (error) {
                console.error('Error fetching demand details:', error);
            }
        };

        fetchDemandDetails();
    }, [id]);

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
        return new Date(dateString).toLocaleString('en-US', options);
    };

    const getEtatDescription = (etatId) => {
        switch (etatId) {
            case 1:
                return "Demande créée";
            case 2:
                return "Demande validée par TME";
            case 3:
                return "Demande refusée par TME";
            case 4:
                return "Demande validée par Captain";
            case 5:
                return "Demande refusée par Captain";
            case 6:
                return "Demande validée par Exploitation";
            case 7:
                return "Demande refusée par Exploitation";
            default:
                return "État inconnu";
        }
    };

    const handleShowModal = (type) => {
        setActionType(type);
        setShowModal(true);
    };

    const handleConfirm = async (formData) => {
        try {
            const token = localStorage.getItem('token');

            if (actionType === 'validate') {
                await axios.put(`http://localhost:8080/api/captain/demand/${id}/validate`, {}, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                alert("Demand validated successfully");
            } else if (actionType === 'reject') {
                await axios.put(`http://localhost:8080/api/captain/demand/${id}/reject`, formData, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                alert("Demand rejected successfully");
            }
            navigate('/captain/demandes');
        } catch (error) {
            console.error(`Error ${actionType}ing demand:`, error);
            alert(`Error ${actionType}ing demand`);
        }
        setShowModal(false);
    };

    if (!demandDetails) {
        return <div>Loading...</div>;
    }

    return (
        <div className="demand-details">
            <h1>Demand Details</h1>
            <div className="details-section">
                <h2>Infos sur Convois</h2>
                <div className="details-grid">
                    <p><strong>Matricule Remorque:</strong> {demandDetails.matricule_remorque}</p>
                    <p><strong>Nombre Essieux Arrière:</strong> {demandDetails.nombre_essieux_arriere}</p>
                    <p><strong>Espacement Essieux:</strong> {demandDetails.espacement_essieux}</p>
                    <p><strong>Fiche Technique:</strong>
                        <a href={`http://localhost:8080/api/demandes/${id}/fiche-technique`} target="_blank" rel="noopener noreferrer">View Technical File</a>
                    </p>
                    <p><strong>Poids Total (Tonnes):</strong> {demandDetails.poids_total_tonnes}</p>
                    <p><strong>Longueur (m):</strong> {demandDetails.longueur_m}</p>
                    <p><strong>Largeur (m):</strong> {demandDetails.largeur_m}</p>
                    <p><strong>Hauteur (m):</strong> {demandDetails.hauteur_m}</p>
                </div>
            </div>

            <div className="details-section">
                <h2>Infos sur Opération</h2>
                <div className="details-grid">
                    <p><strong>Type d'Opération:</strong> {demandDetails.type_operation}</p>
                    <p><strong>Point de Sortie:</strong> {demandDetails.point_sortie}</p>
                    <p><strong>Date de l'Opération:</strong> {formatDate(demandDetails.date_operation)}</p>
                </div>
            </div>

            <div className="details-section">
                <h2>Infos sur Client</h2>
                <div className="details-grid">
                    <p><strong>Demandeur:</strong> {demandDetails.demandeur}</p>
                    <p><strong>Téléphone:</strong> {demandDetails.telephone}</p>
                    <p><strong>Email Client:</strong> {demandDetails.email_client}</p>
                    <p><strong>Nom Société:</strong> {demandDetails.nom_societe}</p>
                </div>
            </div>

            <h2>Selected Itinerary</h2>
            <CaptainItineraryMapComponent selectedItinerary={demandDetails.itineraire} />

            <div className="actions">
                <button
                    className={`validate-btn `}
                    onClick={() => handleShowModal('validate')}
                    
                >
                    Validate
                </button>
                <button
                    className={`reject-btn ${isRejected ? 'btn-disabled' : ''}`}
                    onClick={() => handleShowModal('reject')}
                    disabled={isRejected}
                >
                    Reject
                </button>
            </div>
            
            <h1 className="history-title">Historique</h1>
            <div className="history-section">
                <ul>
                    {history.map((action, index) => (
                        <li key={index}>
                            <strong>{formatDate(action.date_action)}:</strong> {getEtatDescription(action.etat.id)}
                            {action.motif_de_rejet && (
                                <div className="motif-rejet">
                                    <strong>Motif de Rejet:</strong> {action.motif_de_rejet}
                                </div>
                            )}
                            {action.motif_file && (
                                <div className="fichier-rejet">
                                    <strong>Fichier de Rejet:</strong> <a href={`http://localhost:8080/${action.motif_file}`} target="_blank" rel="noopener noreferrer">View File</a>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            </div>

            <ConfirmationModal
                show={showModal}
                onHide={() => setShowModal(false)}
                onConfirm={handleConfirm}
                actionType={actionType}
            />
        </div>
    );
};

export default CaptainDemandDetailsComponent;
