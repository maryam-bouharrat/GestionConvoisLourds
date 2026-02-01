import React, { useEffect, useState } from 'react';
import axios from 'axios';
import TMEItineraryModal from './TMEItineraryModal'; // Import the itinerary modal
import TMEValidateDemande from './TMEValidateDemande'; // Import validation modal
import DemandDetailsModal from './tmeDemandDetailsModal'; // Import demand details modal
import '../styles/TMEDashboard.css';

const TMEDashboard = () => {
  const [demandes, setDemandes] = useState([]);
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [mapData, setMapData] = useState(null);
  const [itineraries, setItineraries] = useState([]);
  const [selectedItineraireId, setSelectedItineraireId] = useState(null);
  const [showItineraryModal, setShowItineraryModal] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false); // For request details modal
  const [rejectReason, setRejectReason] = useState(''); // State for reject reason
  const [selectedFile, setSelectedFile] = useState(null); // State for selected file
  const [successMessage, setSuccessMessage] = useState(''); // State for success message

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:8080/api/requests');
        setDemandes(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des demandes :', error);
      }
    };
    fetchData();
  }, []);
  const fetchDemandes = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/requests');
      setDemandes(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des demandes :', error);
    }
  };
  
  // Open the itinerary modal
  const openItineraryModal = async (demande) => {
    setSelectedDemande(demande);
    try {
      const response = await axios.get(`http://localhost:8080/api/compatible-itineraries/${demande.id}`);
      setItineraries(response.data);
      setShowItineraryModal(true); // Show the itinerary modal
    } catch (error) {
      console.error('Erreur lors de la récupération des itinéraires compatibles :', error);
    }
  };

  // Open the details modal
  const openDetailsModal = (demande) => {
    setSelectedDemande(demande);
    setShowDetailsModal(true); // Show the details modal
  };

  // Show map data for a selected itinerary
  const showMapForItinerary = async (itineraireId) => {
    try {
      const response = await axios.get(`http://localhost:8080/api/mapdata/${itineraireId}`);
      setMapData(response.data);
    } catch (error) {
      console.error('Erreur lors de la récupération des données de la carte :', error);
    }
  };

  // Handle request acceptance
  const handleAccept = async () => {
    try {
      if (!selectedDemande || !selectedItineraireId) {
        console.error('Demande or Itineraire not selected.');
        return;
      }

      // Send the POST request with itineraire_id in the body
      await axios.post(
        `http://localhost:8080/api/accept-request/${selectedDemande.id}`,
        {
          itineraire_id: selectedItineraireId,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`, // Assuming the token is stored in localStorage
          },
        }
      );

      // Optionally refresh the list of requests after acceptance
      const updatedResponse = await axios.get('http://localhost:8080/api/requests');
      setDemandes(updatedResponse.data);
    } catch (error) {
      console.error("Erreur lors de l'acceptation de la demande :", error);
    }
  };

  // Handle request rejection
  const [isLoading, setIsLoading] = useState(false);

const handleReject = async () => {
  try {
    // Check if there is a reason or file for rejection
    if (!rejectReason && !selectedFile) {
      console.error('A reason or file must be provided for rejection.');
      return;
    }

    // Start loading spinner
    setIsLoading(true);

    const formData = new FormData();
    formData.append('id', selectedDemande.id);
    formData.append('motif', rejectReason || '');
    if (selectedFile) {
      formData.append('file', selectedFile);
    }

    // Send the rejection request
    const response = await axios.post(
      `http://localhost:8080/api/reject-request`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      }
    );

    // After success, show success message
    setSuccessMessage('Demande rejetée avec succès !');
    setIsLoading(false); // Stop loading spinner

    // Optionally refresh the list of requests
    fetchDemandes();

    // Close the details modal after a slight delay to show success
    setTimeout(() => {
      setShowDetailsModal(false); // Close modal
    }, 2000); // 2-second delay

  } catch (error) {
    console.error('Erreur lors du rejet de la demande :', error);
    alert('Erreur lors du rejet de la demande.');
    setIsLoading(false); // Stop loading spinner on error
  }
};
  

  return (
    <div className="dashboard-container">
    <div className="dashboard-content">
      <div className="title-with-sticker">
        <h1>Liste des demandes</h1>
        <div className="animated-sticker">📄</div>
      </div>
      {successMessage && <div className="success-message">{successMessage}</div>}
  
      {demandes.length > 0 ? (
        <table className="styled-table">
          <thead>
            <tr>
              <th>Numéro de demande</th>
              <th>Demandeur</th>
              <th>Date de demande</th>
              <th>E-mail</th>
              <th>Société</th>
              <th>Numéro de matricule</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {demandes.map((demande) => (
              <tr key={demande.id}>
                <td>{demande.id}</td>
                <td>{demande.demandeur}</td>
                <td>{new Date(demande.date_creation).toLocaleDateString()}</td>
                <td>{demande.email}</td>
                <td>{demande.societe}</td>
                <td>{demande.matricule}</td>
                <td>
                  <button className="action-button" onClick={() => openDetailsModal(demande)}>
                    Voir Détail
                  </button>
                  <button className="action-button" onClick={() => openItineraryModal(demande)}>
                    Voir Itinéraires
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="no-data">Aucune demande en cours</p>
    
        )}

        {/* Itinerary Modal */}
        <TMEItineraryModal
          show={showItineraryModal}
          handleClose={() => setShowItineraryModal(false)}
          itineraries={itineraries}
          mapData={mapData}
          showMapForItinerary={showMapForItinerary}
          selectedItineraireId={selectedItineraireId}
          setShowValidationModal={setShowValidationModal}
          setSelectedItineraireId={setSelectedItineraireId}
        />

        {/* Validation Modal */}
        <TMEValidateDemande
          show={showValidationModal}
          handleClose={() => setShowValidationModal(false)}
          handleAccept={handleAccept}
          selectedItineraireId={selectedItineraireId}
          selectedDemande={selectedDemande}
        />

        {/* Details Modal */}
        <DemandDetailsModal
  show={showDetailsModal}
  handleClose={() => setShowDetailsModal(false)}
  selectedDemande={selectedDemande}
  rejectReason={rejectReason}
  setRejectReason={setRejectReason}
  handleReject={handleReject}
  onRequestUpdated={fetchDemandes} // Trigger data refresh after rejection
  width="2000px" 
 
/>
      </div>
    </div>
  );
};

export default TMEDashboard;
