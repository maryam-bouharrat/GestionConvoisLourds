import React, { useState, useEffect } from "react";
import axios from "axios";
import '../styles/AdminvalidatedAcc.css';

const ValidatedAccounts = () => {
  const [validatedAccounts, setValidatedAccounts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // Add search term state

  useEffect(() => {
    fetchValidatedAccounts();
  }, []);

  const fetchValidatedAccounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get("http://localhost:8080/api/validated-accounts", {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setValidatedAccounts(response.data);
    } catch (error) {
      console.error("Error fetching validated accounts:", error);
    }
  };

  // Filter accounts based on search term
  const filteredAccounts = validatedAccounts.filter((account) =>
    account.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="validated-accounts-container">
      <div className="admin-content">
        <h2 className="dashboard-title">Comptes Validés</h2>
        <p className="dashboard-subtitle">
          Ces comptes sont ceux des utilisateurs ayant le rôle de <strong>Demandeur</strong>.
        </p>

        {/* Search Input */}
        <div className="search-bar">
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} // Update search term on input change
            className="search-input"
          />
        </div>

        {/* Accounts Table */}
        <div className="accounts-container">
          <table className="accounts-table">
            <thead>
              <tr>
                <th><i className="fas fa-user"></i> Nom d'utilisateur</th>
                <th><i className="fas fa-envelope"></i> Email</th>
                <th><i className="fas fa-calendar-alt"></i> Date de création</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account) => (
                <tr key={account.id}>
                  <td>{account.username}</td>
                  <td>{account.email}</td>
                  <td>{new Date(account.createdAt).toLocaleDateString('fr-FR')}</td> {/* Formatting date */}
                </tr>
              ))}
              {filteredAccounts.length === 0 && (
                <tr>
                  <td colSpan="3" className="no-data">Aucun compte validé pour le moment.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ValidatedAccounts;
