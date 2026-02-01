import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import MapAdd from './MapAdd'; 
import { createItineraire } from '../helper/helper';
import '../styles/itineraryForme.css'
export default function ItineraryForm({ show, handleClose, onSave, initialData, selectedTroncons, refreshItineraries }) {
    const [troncons, setTroncons] = useState(initialData?.troncons || selectedTroncons || []);
    const [capacite, setCapacite] = useState(initialData?.capacite || '');
    const [largeur, setLargeur] = useState(initialData?.largeur || '');
    const [typeFlux, setTypeFlux] = useState(initialData?.typeFlux || ''); 
    const [showSuccessModal, setShowSuccessModal] = useState(false); 

    useEffect(() => {
        if (initialData) {
            setTroncons(initialData.troncons || selectedTroncons || []);
            setCapacite(initialData.capacite || '');
            setLargeur(initialData.largeur || '');
            setTypeFlux(initialData.typeFlux || '');
        }
    }, [initialData, selectedTroncons]);

    const validateForm = () => {
        if (!typeFlux || !capacite || !largeur || troncons.length === 0) {
            alert('Tous les champs doivent être remplis et au moins un tronçon doit être sélectionné.');
            return false;
        }
        return true;
    };

    const handleSaveClick = async () => {
        if (!validateForm()) {
            return; 
        }

        const itineraireData = {
            type_flux: typeFlux,
            capacite,
            largeur,
            troncons,
        };

        try {
            const result = await createItineraire(itineraireData);
            console.log('Itinéraire créé:', result);
            setShowSuccessModal(true);
            await refreshItineraries();  
            onSave(result);
        } catch (error) {
            console.error('Erreur lors de la création de l\'itinéraire:', error.response?.data || error.message);
        }
    };

    const handleResetTroncons = () => {
        setTroncons([]); 
    };

    return (
        <>
           <Modal show={show} onHide={handleClose} dialogClassName="itinerary-modal-dialog" centered>
    <Modal.Header closeButton>
        <Modal.Title>{initialData ? 'Modifier Itinéraire' : 'Ajouter Itinéraire'}</Modal.Title>
    </Modal.Header>
    <Modal.Body>
        {/* Flexbox layout for form and map side by side */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
            {/* Form Section */}
            <div className="itinerary-form-container">
                <Form>
                    <Form.Group as={Row} controlId="formTypeFlux">
                        <Form.Label column sm={4} className="text-right">
                            Type de Flux
                        </Form.Label>
                        <Col sm={8}>
                            <Form.Control
                                type="text"
                                value={typeFlux}
                                onChange={(e) => setTypeFlux(e.target.value)}
                                placeholder="Entrez le type de flux"
                                className="custom-input"
                            />
                        </Col>
                    </Form.Group>

                    <Form.Group as={Row} controlId="formTroncons">
                        <Form.Label column sm={4} className="text-right">
                            Tronçons Sélectionnés
                        </Form.Label>
                        <Col sm={8}>
                            <Form.Control
                                type="text"
                                value={`${troncons.length} tronçon(s) sélectionné(s)`}
                                readOnly
                                className="custom-input"
                            />
                        </Col>
                    </Form.Group>

                    <Form.Group as={Row} controlId="formCapacite">
                        <Form.Label column sm={4} className="text-right">
                            Capacité
                        </Form.Label>
                        <Col sm={8}>
                            <Form.Control
                                type="text"
                                value={capacite}
                                onChange={(e) => setCapacite(e.target.value)}
                                className="custom-input"
                            />
                        </Col>
                    </Form.Group>

                    <Form.Group as={Row} controlId="formLargeur">
                        <Form.Label column sm={4} className="text-right">
                            Largeur
                        </Form.Label>
                        <Col sm={8}>
                            <Form.Control
                                type="text"
                                value={largeur}
                                onChange={(e) => setLargeur(e.target.value)}
                                className="custom-input"
                            />
                        </Col>
                    </Form.Group>
                </Form>
            </div>

            {/* Map Section */}
            <div className="itinerary-map-container">
                <div style={{ height: '100%', width: '100%' }}>
                    <MapAdd 
                        onTronconSelect={(tronconId) => {
                            setTroncons((prevTroncons) => {
                                if (!prevTroncons.includes(tronconId)) {
                                    return [...prevTroncons, tronconId];
                                }
                                return prevTroncons;
                            });
                        }}
                    />
                </div>
                <Button 
                    variant="outline-dark" 
                    size="sm" 
                    onClick={handleResetTroncons}
                    className="itinerary-reset-button"
                >
                    Réinitialiser Tronçons
                </Button>
            </div>
        </div>
    </Modal.Body>

    <Modal.Footer className="itinerary-modal-footer">
        <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', gap: '10px' }}>
            <Button variant="secondary" size="sm" onClick={handleClose}>
                Annuler
            </Button>
            <Button variant="primary" size="sm" onClick={handleSaveClick}>
                Enregistrer
            </Button>
        </div>
    </Modal.Footer>
</Modal>

        </>
    );
}
