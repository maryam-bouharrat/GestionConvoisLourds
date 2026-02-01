// src/components/RegistrationRequests.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/style.css';
import Sidebar from './adminsidebar';

const RegistrationRequests = () => {
  const [registrationRequests, setRegistrationRequests] = useState([]);

  useEffect(() => {
    fetchRegistrationRequests();
  }, []);

  const fetchRegistrationRequests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:7000/admin/registration-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      setRegistrationRequests(response.data);
    } catch (error) {
      console.error('Error fetching registration requests:', error);
    }
  };

  const handleAcceptRequest = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:7000/admin/accept-request', { id }, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      fetchRegistrationRequests(); // Refresh the list after accepting
    } catch (error) {
      console.error('Error accepting registration request:', error);
    }
  };

  const handleRejectRequest = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:7000/admin/reject-request', { id }, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      fetchRegistrationRequests(); // Refresh the list after rejecting
    } catch (error) {
      console.error('Error rejecting registration request:', error);
    }
  };

  return (
    <div className="container">
      <Sidebar />
      <div className="content">
        <h2>Registration Requests</h2>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Nom d'utilisateur</th>
                <th>Email</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {registrationRequests.map((request) => (
                <tr key={request.id}>
                  <td>{request.username}</td>
                  <td>{request.email}</td>
                  <td>
                    <button onClick={() => handleAcceptRequest(request.id)}>Accepter</button>
                    <button onClick={() => handleRejectRequest(request.id)}>Refuser</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RegistrationRequests;
