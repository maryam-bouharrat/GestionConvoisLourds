import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import Map from './tmeMap';  // Ensure your Map component is imported
import '../styles/TMEItineraryModal.css'; // Import your new CSS file

const TMEItineraryModal = ({ show, handleClose, itineraries, mapData, showMapForItinerary, selectedItineraireId, setShowValidationModal, setSelectedItineraireId }) => {
    const [selectedItinerary, setSelectedItinerary] = useState(null);  // To track the selected itinerary

    return (
        <Modal
        show={show}
        onHide={handleClose}
        dialogClassName="custom-itinerary-modal" /* Ensure this class is applied */
        centered /* This will center the modal */
    >
        <Modal.Header closeButton>
            <Modal.Title>Itinéraires Compatibles</Modal.Title>
        </Modal.Header>
        <Modal.Body className="custom-itinerary-body">
            <table className="custom-itinerary-table">
                <thead>
                    <tr>
                        <th>Type de flux</th>
                        <th>Capacité</th>
                        <th>Largeur</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {itineraries.map((itinerary) => (
                        <tr key={itinerary.id}>
                            <td>{itinerary.type_flux}</td>
                            <td>{itinerary.capacite}</td>
                            <td>{itinerary.largeur}</td>
                            <td>
                                <button className="custom-itinerary-button" onClick={() => {
                                    showMapForItinerary(itinerary.id);
                                    setSelectedItineraireId(itinerary.id);
                                    setSelectedItinerary(itinerary);
                                }}>
                                    Afficher
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
    
            {mapData && <Map selectedItinerary={selectedItinerary} />}
    
            {selectedItineraireId && (
                <p style={{ marginTop: '10px' }}>L'itinéraire ID {selectedItineraireId} est sélectionné.</p>
            )}
        </Modal.Body>
        <Modal.Footer>
            <Button className="custom-footer-button custom-footer-close" onClick={handleClose}>
                Fermer
            </Button>
            {selectedItineraireId && (
                <Button className="custom-footer-button custom-footer-choose" onClick={() => setShowValidationModal(true)}>
                    Choisir Itinéraire
                </Button>
            )}
        </Modal.Footer>
    </Modal>
    

    );
};

export default TMEItineraryModal;
