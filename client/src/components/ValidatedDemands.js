import React, { useEffect, useState } from 'react';
import axios from 'axios';
import MapComponent from './tmevalidateddemandesMap';
import '../styles/TMEvalidatedemands.css';

const ValidatedDemands = () => {
    const [demandes, setDemandes] = useState([]);
    const [selectedDemande, setSelectedDemande] = useState(null);
    const [mapData, setMapData] = useState(null);
    const [selectedTroncons, setSelectedTroncons] = useState([]); 
    const [itineraryModalIsOpen, setItineraryModalIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchValidatedDemands = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/validated-requests', {
                    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
                });
                setDemandes(response.data);
            } catch (error) {
                console.error('Error fetching validated demands:', error);
            }
        };
        fetchValidatedDemands();
    }, []);

    const openItineraryModal = async (demande) => {
        setSelectedDemande(demande);
        setIsLoading(true);
        try {
            const response = await axios.get(`http://localhost:8080/api/selected-itinerary/${demande.id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            console.log('API Response:', response.data);  
            setMapData(response.data.geojson);
            setSelectedTroncons(response.data.troncons);
            console.log('Troncons:', response.data.troncons);  
            setItineraryModalIsOpen(true);
        } catch (error) {
            console.error('Error fetching itinerary for the demande:', error);
        }
        setIsLoading(false);
    };

    const closeItineraryModal = () => {
        setItineraryModalIsOpen(false);
    };

    return (
        <div className="dashboard-container">
            <h1 className="content-header">
                Demandes Validées 
                <span className="sticker">✅ </span> {/* Sticker ici */}
            </h1>

            <div className="spacer"></div> {/* Ligne vide pour l'espacement */}

            {demandes.length > 0 ? (
                <table className="styled-table">
                    <thead>
                        <tr>
                            <th>Numéro de demande</th>
                            <th>Demandeur</th>
                            <th>Date de demande</th>
                            <th>Téléphone</th>
                            <th>E-mail</th>
                            <th>Société</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {demandes.map((demande) => (
                            <tr key={demande.id}>
                                <td>{demande.id}</td>
                                <td>{demande.demandeur}</td>
                                <td>{new Date(demande.date_creation).toLocaleDateString()}</td>
                                <td>{demande.telephone}</td>
                                <td>{demande.email}</td>
                                <td>{demande.societe}</td>
                                <td>
                                    <button className="action-button" onClick={() => openItineraryModal(demande)}>
                                        Voir Itinéraire
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p className="no-data">Aucune demande validée</p>
            )}

            {itineraryModalIsOpen && (
                <div className="modal-overlay">
                    <div className="custom-modal">
                        <div className="modal-content">
                            <h2>Itinéraire Sélectionné</h2>
                            {isLoading ? (
                                <p>Chargement de l'itinéraire...</p>
                            ) : (
                                <div className="map-section">
                                    <MapComponent selectedTroncons={selectedTroncons} />
                                </div>
                            )}
                            <div className="modal-buttons">
                                <button className="modal-close-button" onClick={closeItineraryModal}>Fermer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ValidatedDemands;
