import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';  // Importing react-toastify components
import 'react-toastify/dist/ReactToastify.css';  // Importing toastify styles
import '../styles/style.css';

const AdminDashboard = () => {
  const [registrationRequests, setRegistrationRequests] = useState([]);

  useEffect(() => {
    fetchRegistrationRequests();
  }, []);

  const fetchRegistrationRequests = async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await axios.get("http://localhost:8080/api/registration-requests", {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      setRegistrationRequests(response.data);
    } catch (error) {
      console.error("Error fetching registration requests:", error);
    }
  };

  const handleAcceptRequest = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post("http://localhost:8080/api/accept-request", { id }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Show success toast notification
      toast.success("Le compte a été accepté avec succès !");
      fetchRegistrationRequests(); // Refresh the list after accepting
    } catch (error) {
      console.error("Error accepting registration request:", error);
      toast.error("Erreur lors de l'acceptation du compte.");
    }
  };

  const handleRejectRequest = async (id) => {
    try {
        const token = localStorage.getItem('token');
        await axios.post("http://localhost:8080/api/rejectRegistraction-request", { id }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        // Show success toast notification
        toast.success("Le compte a été rejeté avec succès et supprimé !");
        
        fetchRegistrationRequests();  // Refresh the list after rejecting
    } catch (error) {
        console.error("Error rejecting registration request:", error);
        toast.error("Erreur lors du rejet du compte.");
    }
};

  return (
    <div className="admin-dashboard-container">
      <ToastContainer /> {/* Toast container to show notifications */}
      <div className="admin-content">
        <h2 className="dashboard-title">Demandes d'inscription</h2>
        <div className="requests-container">
          <table className="request-table">
            <thead>
              <tr>
                <th>Nom d'utilisateur</th>
                <th>Email</th>
                <th>Date de création</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
  {registrationRequests.map((request) => (
    <tr key={request.id}>
      <td>{request.username}</td>
      <td>{request.email}</td>
      <td>{new Date(request.createdAt).toLocaleDateString('fr-FR')}</td>
      <td>
        <button className="accept-btn" onClick={() => handleAcceptRequest(request.id)}>Accepter</button>
        <button className="reject-btn" onClick={() => handleRejectRequest(request.id)}>Refuser</button>
      </td>
    </tr>
  ))}
  {registrationRequests.length === 0 && (
    <tr>
      <td colSpan="4" className="no-data">Aucune demande d'inscription pour le moment.</td>
    </tr>
  )}
</tbody>

          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
