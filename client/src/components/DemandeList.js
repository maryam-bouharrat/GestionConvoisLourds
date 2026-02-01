import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Card, Button, Container, Row, Col, Table, Modal, FormControl, InputGroup, Badge } from 'react-bootstrap';
import { FaSearch, FaEye, FaTrashAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import '../styles/DemandeList.css'; // Custom CSS for creative design

export default function DemandeList() {
    const [demandes, setDemandes] = useState([]);
    const [filteredDemandes, setFilteredDemandes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedDemandeId, setSelectedDemandeId] = useState(null);
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        const fetchDemandes = async () => {
            try {
                const response = await axios.get('http://localhost:8080/api/demandes', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setDemandes(response.data);
                setFilteredDemandes(response.data);
            } catch (error) {
                console.error('Error fetching demandes:', error);
            }
        };
        fetchDemandes();
    }, [token]);

    const handleSearch = (e) => {
        const query = e.target.value.toLowerCase();
        setSearchQuery(query);
        setFilteredDemandes(demandes.filter((demande) =>
            demande.matricule_remorque.toLowerCase().includes(query) ||
            demande.type_operation.toLowerCase().includes(query) ||
            getStatus(demande.etat.id).toLowerCase().includes(query)
        ));
    };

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

    const getStatusColor = (etatId) => {
        switch (etatId) {
            case 6:
                return 'badge-success'; // Green for "Validé"
            case 7:
            case 5:
            case 3:
                return 'badge-danger'; // Red for "Refusé"
            case 1:
                return 'badge-primary'; // Blue for "Créé"
            default:
                return 'badge-warning'; // Yellow for "En cours"
        }
    };

    const handleDelete = async () => {
        try {
            await axios.delete(`http://localhost:8080/api/demandes/${selectedDemandeId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Demande supprimée avec succès');
            setDemandes(demandes.filter((demande) => demande.id !== selectedDemandeId));
            setFilteredDemandes(filteredDemandes.filter((demande) => demande.id !== selectedDemandeId));
        } catch (error) {
            toast.error('Erreur lors de la suppression de la demande');
            console.error('Error deleting demande:', error);
        }
        setShowModal(false);
    };

    const handleShowModal = (demandeId) => {
        setSelectedDemandeId(demandeId);
        setShowModal(true);
    };

    const handleCloseModal = () => setShowModal(false);

    return (
        <Container fluid className="requestList d-flex flex-column align-items-center" style={{ minHeight: '100vh', paddingTop: '20px', backgroundColor: '#f1f3f5' }}>
            
            {/* Sticker for showing total requests */}
            <div className="sticker-container">
                <Badge pill bg="info" className="sticker">
                    Liste des Demandes (Total: {demandes.length})
                </Badge>
            </div>
            
            <Card className="shadow-sm w-100" style={{ maxWidth: '1000px', padding: '20px', marginBottom: '20px', backgroundColor: '#343a40', color: '#ffffff' }}>
                <Row className="align-items-center">
                    <Col md={6}>
                        {/* Title Section */}
                        <h2 className="mb-0" style={{ fontWeight: 'bold', fontSize: '1.8rem', color: '#ffffff', textAlign: 'left' }}>Liste des Demandes</h2>
                    </Col>
                    <Col md={6}>
                        {/* Search Bar */}
                        <InputGroup className="mb-0" style={{ maxWidth: '100%' }}>
                            <InputGroup.Text style={{ backgroundColor: '#007bff', color: '#ffffff' }}>
                                <FaSearch />
                            </InputGroup.Text>
                            <FormControl
                                type="text"
                                placeholder="Rechercher par matricule, opération, ou statut"
                                value={searchQuery}
                                onChange={handleSearch}
                                style={{
                                    borderRadius: '0 8px 8px 0',
                                    padding: '12px',
                                    fontSize: '1.1rem',
                                    width: '400px', // Increase the width
                                    border: '1px solid #ddd',
                                }}
                            />
                        </InputGroup>
                    </Col>
                </Row>
            </Card>

            {/* Table Section */}
            <Card className="shadow-sm w-100" style={{ maxWidth: '1000px', padding: '20px', backgroundColor: '#ffffff' }}>
                <Table bordered hover className="mt-3 text-center" style={{ color: '#212529' }}>
                    <thead>
                        <tr className="table-header" style={{ backgroundColor: '#007bff', color: '#ffffff' }}>
                            <th>#</th>
                            <th>Matricule du Remorque</th>
                            <th>Type d'Opération</th>
                            <th>Date de Création</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredDemandes.map((demande, index) => (
                            <tr key={demande.id}>
                                <td>{index + 1}</td>
                                <td>{demande.matricule_remorque}</td>
                                <td>{demande.type_operation}</td>
                                <td>{new Date(demande.date_creation).toLocaleDateString()}</td>
                                <td>
                                    <span className={`badge ${getStatusColor(demande.etat.id)}`} style={{ padding: '8px 12px', borderRadius: '12px' }}>
                                        {getStatus(demande.etat.id)}
                                    </span>
                                </td>
                                <td>
                                    <Button
                                        variant="info"
                                        className="action-btn d-flex align-items-center"
                                        onClick={() => navigate(`/demandes/${demande.id}`)}
                                        style={{ padding: '5px 12px', fontSize: '0.9rem', borderRadius: '8px', marginRight: '10px' }}
                                    >
                                        <FaEye className="me-1" /> Voir Détail
                                    </Button>
                                    <Button
                                        variant="danger"
                                        className="action-btn d-flex align-items-center"
                                        onClick={() => handleShowModal(demande.id)}
                                        disabled={demande.etat.id !== 1} // Disable button if status is not 'Créé'
                                        style={{ padding: '5px 12px', fontSize: '0.9rem', borderRadius: '8px' }}
                                    >
                                        <FaTrashAlt className="me-1" /> Supprimer
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </Card>

            {/* Confirmation Modal */}
            <Modal show={showModal} onHide={handleCloseModal} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirmation</Modal.Title>
                </Modal.Header>
                <Modal.Body>Êtes-vous sûr de vouloir supprimer cette demande ?</Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>Annuler</Button>
                    <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}
