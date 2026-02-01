import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';

const TMEValidateDemande = ({ show, handleClose, handleAccept, selectedItineraireId, selectedDemande }) => {
    const [successMessage, setSuccessMessage] = useState(''); // State for the success message

    // Ensure that selectedDemande and selectedItineraireId exist before rendering
    if (!selectedDemande || !selectedItineraireId) {
        return null; // Don't render the modal if they are null or undefined
    }

    const handleAcceptWithMessage = async () => {
        await handleAccept(); // Call the actual accept function
        setSuccessMessage(`La demande ${selectedDemande.id} a été validée avec succès !`); // Show success message
    };

    return (
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Valider la Demande</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {/* Show success message if available */}
                {successMessage ? (
                    <p className="text-success">{successMessage}</p> // Success message styling
                ) : (
                    <>
                        <p>Vous êtes sur le point de valider l'itinéraire ID {selectedItineraireId} pour la demande numéro {selectedDemande.id}.</p>
                        <p>Confirmez-vous cette action ?</p>
                    </>
                )}
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>
                    {successMessage ? 'Fermer' : 'Annuler'}
                </Button>
                {!successMessage && (
                    <Button variant="primary" onClick={handleAcceptWithMessage}>
                        Valider
                    </Button>
                )}
            </Modal.Footer>
        </Modal>
    );
};

export default TMEValidateDemande;
