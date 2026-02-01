import React, { useState } from 'react';
import { Button, Modal, Form } from 'react-bootstrap';

const ConfirmationModal = ({ show, onHide, onConfirm, actionType }) => {
    const [motifDeRejet, setMotifDeRejet] = useState("");
    const [file, setFile] = useState(null);

    const handleFileChange = (event) => {
        setFile(event.target.files[0]);
        console.log('Selected file:', event.target.files[0]); // Log pour voir le fichier sélectionné
    };

    const handleConfirm = () => {
        const data = new FormData();
    
        // Ajouter le motif_de_rejet seulement s'il existe
        if (motifDeRejet) {
            data.append('motif_de_rejet', motifDeRejet);
        }
    
        // Ajouter le fichier seulement s'il existe
        if (file) {
            data.append('file', file);
        }
    
        console.log('Data being sent:', Array.from(data.entries())); // Log pour vérifier les données envoyées
    
        onConfirm(data); // Passer les données au composant parent
        onHide();
    };
    
    return (
        <Modal show={show} onHide={onHide}>
            <Modal.Header closeButton>
                <Modal.Title>{actionType === 'validate' ? 'Confirm Validation' : 'Confirm Rejection'}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {actionType === 'reject' && (
                    <>
                        <Form.Group>
                            <Form.Label>Motif de Rejet (Optionnel)</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter reason (optional)"
                                value={motifDeRejet}
                                onChange={(e) => setMotifDeRejet(e.target.value)}
                            />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label>Upload File (Optionnel)</Form.Label>
                            <Form.Control
                                type="file"
                                onChange={handleFileChange}
                                style={{ display: 'block', width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #007bff', borderRadius: '4px', backgroundColor: '#f0f8ff' }}
                            />
                        </Form.Group>
                        <p>You can reject the demand with or without a reason.</p>
                    </>
                )}
                <p>Are you sure you want to {actionType} this demand?</p>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Cancel
                </Button>
                <Button variant={actionType === 'validate' ? 'success' : 'danger'} onClick={handleConfirm}>
                    {actionType === 'validate' ? 'Validate' : 'Reject'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ConfirmationModal;
