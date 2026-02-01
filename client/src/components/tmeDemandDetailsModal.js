import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import { FaFileUpload } from 'react-icons/fa';
import axios from 'axios';
import '../styles/DemandDetailsModal.css';

const DemandDetailsModal =  ({ show, handleClose, selectedDemande, rejectReason, setRejectReason, onRequestUpdated, width = '800px', height = '600px' }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!show) {
            setSelectedFile(null);
            setLoading(false);
            setRejectReason('');
        }
    }, [show, setRejectReason]);

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0]);
    };

    const handleSubmitReject = async () => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('id', selectedDemande.id);
            formData.append('motif', rejectReason);
            if (selectedFile) {
                formData.append('file', selectedFile);
            }

            await axios.post('http://localhost:8080/api/reject-request', formData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Reset form state after submission
            setRejectReason('');
            setSelectedFile(null);
            handleClose();
            onRequestUpdated();
        } catch (error) {
            console.error('Erreur lors du rejet de la demande :', error);
            alert('Erreur lors du rejet de la demande.');
        } finally {
            setLoading(false);
        }
    };

    if (!selectedDemande) {
        return null;
    }

    return (
        <Modal
            show={show}
            onHide={handleClose}
            size="lg"
            centered
            backdrop="static" // Prevent closing on outside click
            keyboard={false}   // Prevent closing on ESC
            style={{ zIndex: '1051', maxWidth: width, maxHeight: height }} // Set max dimensions
        >
            <Modal.Header closeButton>
                <Modal.Title>Détails de la Demande</Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ maxHeight: '1500px', overflowY: 'auto' }}>
                <div className="details-section">
                    <h5 className="section-title">Informations sur le Convoi</h5>
                    <div className="details-grid">
                        <div><strong>Numéro de demande :</strong> {selectedDemande.id}</div>
                        <div><strong>Matricule Remorque :</strong> {selectedDemande.matricule_remorque}</div>
                        <div><strong>Nombre Essieux Arrière :</strong> {selectedDemande.nombre_essieux_arriere}</div>
                        <div><strong>Espacement Essieux :</strong> {selectedDemande.espacement_essieux} m</div>
                        <div><strong>Poids Total (tonnes) :</strong> {selectedDemande.poids_total_tonnes}</div>
                        <div><strong>Longueur (m) :</strong> {selectedDemande.longueur_m}</div>
                        <div><strong>Largeur (m) :</strong> {selectedDemande.largeur_m}</div>
                        <div><strong>Hauteur (m) :</strong> {selectedDemande.hauteur_m}</div>
                    </div>
                </div>

                <div className="details-section">
                    <h5 className="section-title">Informations sur l'Opération</h5>
                    <div className="details-grid">
                        <div><strong>Type d'Opération :</strong> {selectedDemande.type_operation}</div>
                        <div><strong>Point de Sortie :</strong> {selectedDemande.point_sortie}</div>
                        <div><strong>Date d'Opération :</strong> {new Date(selectedDemande.date_operation).toLocaleDateString()}</div>
                    </div>
                </div>

                <div className="details-section">
                    <h5 className="section-title">Informations sur le Client</h5>
                    <div className="details-grid">
                        <div><strong>Demandeur :</strong> {selectedDemande.demandeur}</div>
                        <div><strong>Téléphone :</strong> {selectedDemande.telephone}</div>
                        <div><strong>Email :</strong> {selectedDemande.email_client}</div>
                        <div><strong>Société :</strong> {selectedDemande.nom_societe}</div>
                    </div>
                </div>

                <div className="details-section reject-section">
                    <h5 className="section-title">Motif de Rejet</h5>
                    <Form.Group controlId="rejectReason">
                        <Form.Label>Motif de Rejet (Texte)</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Entrez le motif du refus"
                        />
                    </Form.Group>

                    <Form.Group controlId="motifFile" className="file-upload-group">
                        <Form.Label className="mr-2">Ajouter un Fichier de Motif (PDF)</Form.Label>
                        <Button variant="outline-secondary" as="label" className="custom-file-button">
                            <FaFileUpload />
                            <input
                                type="file"
                                accept="application/pdf"
                                onChange={handleFileChange}
                                style={{ display: 'none' }} 
                            />
                        </Button>
                        <div className="file-name">
                            {selectedFile ? selectedFile.name : "Aucun fichier sélectionné"}
                        </div>
                    </Form.Group>
                </div>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose} disabled={loading}>
                    Annuler
                </Button>

                <Button variant="danger" onClick={handleSubmitReject} disabled={loading}>
                    {loading ? (
                        <Spinner animation="border" size="sm" role="status" aria-hidden="true" />
                    ) : (
                        'Rejeter la Demande'
                    )}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default DemandDetailsModal;
