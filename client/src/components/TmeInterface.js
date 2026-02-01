import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Button, Table } from 'react-bootstrap';
import axios from 'axios';
import MapComponent from './Map';
import Sidebar from './TmeSidebar';
import '../styles/TmeInterface.css';
import ItineraryForm from './ItineraryForm';
import ItineraryEditForm from './ItineraryEditForm';

export default function TmeInterface() {
    const [itineraries, setItineraries] = useState([]);
    const [selectedItinerary, setSelectedItinerary] = useState(null);
    const [editingItineraryId, setEditingItineraryId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [editFormData, setEditFormData] = useState({
        id: null, 
        type_flux: '',
        capacite: '',
        largeur: '',
        troncons: [],
    });

    const fetchItineraries = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/itineraires');
            setItineraries(response.data);
            console.log('Itineraries fetched: ', response.data);
        } catch (error) {
            console.error('Error fetching itineraries:', error);
        }
    };

    useEffect(() => {
        fetchItineraries();
    }, []);

    const handleRowClick = (itineraire) => {
        setSelectedItinerary(itineraire);
        console.log('Selected Itinerary ID:', itineraire);
        console.log('Selected Itinerary ID:', itineraire.id);
    };

    const handleEditClick = (itineraire) => {
        setEditingItineraryId(itineraire.id);
        setEditFormData({
            id: itineraire.id, 
            type_flux: itineraire.type_flux,
            capacite: itineraire.capacite,
            largeur: itineraire.largeur,
            troncons: itineraire.troncons,
        });
        setSelectedItinerary(itineraire);
        setShowEditForm(true); 
    };

    const handleSaveChanges = (updatedItinerary) => {
        setItineraries(itineraries.map(i => i.id === updatedItinerary.id ? updatedItinerary : i));
        setEditingItineraryId(null);
        setShowEditForm(false);
    };

    const handleDeleteItinerary = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/itineraires/${id}`);
            setItineraries(itineraries.filter(i => i.id !== id));
        } catch (error) {
            console.error('Error deleting itinerary:', error);
        }
    };

    const handleAddItineraryClick = () => {
        setSelectedItinerary(null);
        setEditingItineraryId(null);
        setEditFormData({
            type_flux: '',
            capacite: '',
            largeur: '',
            troncons: [],
        });
        setShowForm(true);
    };

    const handleFormClose = () => {
        setShowForm(false);
        setShowEditForm(false);
    };

    return (
        <div className="dashboard-container">
            <div className="sidebar">
                <Sidebar />
            </div>
            <div className="main-content">
                <div className="header">
                    <h2>Liste des Itinéraires</h2>
                </div>
                <div className="content-row">
                    <div className="table-container">
                        <Table className="custom-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Type de Flux</th>
                                    <th>Capacité</th>
                                    <th>Largeur</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {itineraries.map((itineraire) => {
                                    const isSelected = selectedItinerary?.id === itineraire.id;
                                    console.log(`Row ${itineraire.id} selected: `, isSelected);
                                    
                                    return (
                                        <tr 
                                            key={itineraire.id} 
                                            className={isSelected ? 'selected' : ''}
                                            onClick={() => handleRowClick(itineraire)}
                                        >
                                            <td>{itineraire.id}</td>
                                            <td>{itineraire.type_flux}</td>
                                            <td>{itineraire.capacite}</td>
                                            <td>{itineraire.largeur}</td>
                                            <td>
    <span
        className="sticker-btn modifier"
        onClick={(e) => {
            e.stopPropagation();
            handleEditClick(itineraire);
        }}
    >
        Modifier
    </span>
    <span
        className="sticker-btn supprimer"
        onClick={(e) => {
            e.stopPropagation();
            handleDeleteItinerary(itineraire.id);
        }}
    >
        Supprimer
    </span>
</td>

                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </div>
                    <div className="map-container">
                        <MapComponent
                            itineraries={itineraries}
                            selectedItinerary={selectedItinerary}
                        />
                    </div>
                </div>
                <div className="add-button-container">
                    <Button 
                        className="add-itinerary-btn" 
                        onClick={handleAddItineraryClick}
                    >
                        Ajouter Itinéraire
                    </Button>
                </div>
                {showForm && (
                    <ItineraryForm 
                        show={showForm}
                        handleClose={handleFormClose}
                        onSave={(newItinerary) => {
                            if (editingItineraryId) {
                                setItineraries(itineraries.map(i => i.id === newItinerary.id ? newItinerary : i));
                            } else {
                                setItineraries([...itineraries, newItinerary]);
                            }
                            handleFormClose();
                        }}
                        initialData={editingItineraryId ? editFormData : null}
                        selectedTroncons={editFormData.troncons}
                        refreshItineraries={fetchItineraries}
                    />
                )}

                {showEditForm && (
                    <ItineraryEditForm 
                        show={showEditForm}
                        handleClose={handleFormClose}
                        onSave={handleSaveChanges}
                        initialData={editFormData}
                    />
                )}
            </div>
        </div>
    );
}
