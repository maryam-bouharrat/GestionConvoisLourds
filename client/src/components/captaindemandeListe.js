import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaEye, FaCheck, FaTimes } from 'react-icons/fa'; // Importer les icônes

import { useAuthStore } from '../store/store';
import '../styles/CaptainDemandeList.css';
import ConfirmationModal from './captainConfirmationModal';

const CaptainDemandeListComponent = () => {
    const [demandes, setDemandes] = useState([]);
    const [rejectionStatus, setRejectionStatus] = useState({});
    const [showModal, setShowModal] = useState(false);
    const [actionType, setActionType] = useState('');
    const [selectedDemandId, setSelectedDemandId] = useState(null);
    const { token } = useAuthStore(state => state.auth);

    const navigate = useNavigate();

    const fetchDemandes = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/captain/validated-demandes', {
                headers: { Authorization: `Bearer ${token}` },
            });
            setDemandes(response.data);

            // Fetch rejection status for each demand
            const statusPromises = response.data.map(demande => 
                axios.get(`http://localhost:8080/api/captain/demand/${demande.id}/check-rejection`, {
                    headers: { Authorization: `Bearer ${token}` },
                })
            );

            const statusResults = await Promise.all(statusPromises);
            const statusMap = statusResults.reduce((map, result, index) => {
                map[response.data[index].id] = result.data.isRejected;
                return map;
            }, {});

            setRejectionStatus(statusMap);
        } catch (error) {
            console.error('Error fetching demandes:', error);
        }
    };

    useEffect(() => {
        fetchDemandes();
    }, [token]);

    const handleShowModal = (type, id) => {
        setActionType(type);
        setSelectedDemandId(id);
        setShowModal(true);
    };

    const handleConfirm = async (commentaire) => {
        try {
            if (actionType === 'validate') {
                await axios.put(`http://localhost:8080/api/captain/demand/${selectedDemandId}/validate`, {}, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                alert("Demand validated successfully");
            } else if (actionType === 'reject') {
                await axios.put(`http://localhost:8080/api/captain/demand/${selectedDemandId}/reject`, commentaire, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                alert("Demand rejected successfully");
            }

            await fetchDemandes();
            navigate('/captain/demandes');
        } catch (error) {
            console.error(`Error ${actionType}ing demand:`, error);
            alert(`Error ${actionType}ing demand`);
        }
        setShowModal(false);
    };

    return (
        <div className="demande-list">
            <div className="titre-container">
            <h2>
        Liste des Demandes Validées par TME
        <span className="animated-sticker">✅</span> {/* Sticker animé */}
    </h2>
            </div>
            {demandes.length === 0 ? (
                <p>Aucune demande validée trouvée.</p>
            ) : (
                demandes.map(demande => (
                    <div key={demande.id} className="demande-item">
                        <div className="left-section">
                            <h3>Demande #{demande.id}</h3>
                            <p><strong>Type Opération:</strong> {demande.type_operation}</p>
                            <p><strong>Point de Sortie:</strong> {demande.point_sortie}</p>
                        </div>
                        <div className="right-section">
                        <button 
    onClick={() => navigate(`/captain/demand/${demande.id}`)} 
    className="details-history-btn">
    <FaEye /> Détails et Historique
</button>
<button 
    onClick={() => handleShowModal('validate', demande.id)} 
    className={`validate-btn `}>
    <FaCheck /> Valider
</button>
<button 
    onClick={() => handleShowModal('reject', demande.id)} 
    className={`reject-btn ${rejectionStatus[demande.id] ? 'btn-disabled' : ''}`}
    disabled={rejectionStatus[demande.id]}>
    <FaTimes /> Refuser
</button>
                        </div>
                    </div>
                ))
            )}

            <ConfirmationModal
                show={showModal}
                onHide={() => setShowModal(false)}
                onConfirm={handleConfirm}
                actionType={actionType}
            />
        </div>
    );
};

export default CaptainDemandeListComponent;
