import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import MapEdit from './MapEdit';
import '../styles/itineraryeditForm.css';

export default function ItineraryEditForm({ show, handleClose, onSave, initialData }) {
    const [typeFlux, setTypeFlux] = useState(initialData?.type_flux || '');
    const [capacite, setCapacite] = useState(initialData?.capacite || '');
    const [largeur, setLargeur] = useState(initialData?.largeur || '');
    const [troncons, setTroncons] = useState(initialData?.troncons || []);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [resetTroncons, setResetTroncons] = useState(false);

    useEffect(() => {
        if (initialData) {
            setTypeFlux(initialData.type_flux || '');
            setCapacite(initialData.capacite || '');
            setLargeur(initialData.largeur || '');
            setTroncons(initialData.troncons || []);
        }
    }, [initialData]);

    const validateForm = () => {
        if (!typeFlux || !capacite || !largeur || troncons.length === 0) {
            alert('Tous les champs doivent être remplis et au moins un tronçon doit être sélectionné.');
            return false;
        }
        return true;
    };

    async function handleSaveClick() {
        const itineraireData = {
            type_flux: typeFlux,
            capacite,
            largeur,
            troncons,
        };

        const itineraireId = initialData?.id;

        try {
            const response = await axios.put(`http://localhost:8080/api/itineraires/${itineraireId}`, itineraireData);
            console.log('Itinéraire modifié:', response.data);
            onSave(response.data);
            setShowSuccessModal(true);
        } catch (error) {
            console.error('Erreur lors de la modification de l\'itinéraire:', error.response ? error.response.data : error.message);
            alert('Erreur lors de la modification de l\'itinéraire.');
        }
    }

    const handleResetTroncons = () => {
        setTroncons([]);
        setResetTroncons(true);
    };

    return (
        <>
           <Modal show={show} onHide={handleClose} centered dialogClassName="custom-modal-dialog">
    <Modal.Header closeButton>
        <Modal.Title>Modifier Itinéraire</Modal.Title>
    </Modal.Header>
    <Modal.Body>
        <div className="form-map-layout">
            <div className="form-container">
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
            <div className="map-container-expanded">
                <MapEdit
                    selectedTroncons={troncons}
                    onTronconSelect={(tronconId, action) => {
                        if (action === 'add') {
                            setTroncons((prevTroncons) => [...prevTroncons, tronconId]);
                        } else if (action === 'remove') {
                            setTroncons((prevTroncons) => prevTroncons.filter(id => id !== tronconId));
                        }
                    }}
                    resetTroncons={resetTroncons}
                />
                <Button variant="outline-secondary" size="sm" onClick={handleResetTroncons} className="reset-button">
                    Réinitialiser
                </Button>
            </div>
        </div>
    </Modal.Body>
    <Modal.Footer className="modal-footer-styled">
        <Button variant="secondary" size="sm" onClick={handleClose}>
            Annuler
        </Button>
        <Button variant="success" size="sm" onClick={handleSaveClick}>
            Enregistrer
        </Button>
    </Modal.Footer>
</Modal>
        </>
    );
}
