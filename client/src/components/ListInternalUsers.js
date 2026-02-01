import React, { useState, useEffect } from "react";
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/ListInternUsers.css';
import AddUserModal from "./AdminAddUserModal";
import EditUserModal from "./adminEditUserModal";

const ListInternalUsers = () => {
  const [internalUsers, setInternalUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState(''); 
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false); 
  const [selectedUser, setSelectedUser] = useState(null); 
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null); 

  useEffect(() => {
    fetchInternalUsers();
  }, []);

  const fetchInternalUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get("http://localhost:8080/api/internal-users", {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      setInternalUsers(response.data);
    } catch (error) {
      console.error("Error fetching internal users:", error);
    }
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleRoleFilter = (role) => {
    setRoleFilter(role);
    setActiveFilter(role);
  };

  // Handle opening Add User Modal
  const handleOpenAddUserModal = () => {
    setShowAddUserModal(true);
  };

  // Handle closing Add User Modal
  const handleCloseAddUserModal = () => {
    setShowAddUserModal(false);
  };

  // Handle opening Edit User Modal
  const handleOpenEditUserModal = (user) => {
    setSelectedUser(user); 
    setShowEditUserModal(true); 
  };

  // Handle closing Edit User Modal
  const handleCloseEditUserModal = () => {
    setShowEditUserModal(false);
    setSelectedUser(null); 
  };

  // Handle opening delete confirmation modal
  const handleDeleteUserClick = (user) => {
    setUserToDelete(user);
    setShowDeleteConfirmation(true); // Show confirmation modal
  };

  // Handle delete user
  const handleDeleteUser = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/users/${userToDelete.id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchInternalUsers(); // Refresh user list
      setShowDeleteConfirmation(false); // Close confirmation modal
      toast.success("Utilisateur supprimé avec succès !");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Erreur lors de la suppression de l'utilisateur.");
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirmation(false); // Close the delete confirmation modal
  };

  // Submit new user
  const handleAddUser = async (userData) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/add-user', userData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchInternalUsers(); 
      handleCloseAddUserModal(); 
      
      toast.success("Utilisateur ajouté avec succès !");
    } catch (error) {
      console.error("Error adding user:", error);
      toast.error("Erreur lors de l'ajout de l'utilisateur.");
    }
  };

  // Submit edited user information
  const handleEditUser = async (updatedUserData) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/users/${selectedUser.id}`, updatedUserData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      fetchInternalUsers(); 
      handleCloseEditUserModal(); 
      
      toast.success("Utilisateur mis à jour avec succès !");
    } catch (error) {
      console.error("Error editing user:", error);
      toast.error("Erreur lors de la modification de l'utilisateur.");
    }
  };

  const filteredUsers = internalUsers.filter(user => {
    return (
      (!roleFilter || user.role === roleFilter) && 
      (user.username.toLowerCase().includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  return (
    <div className="internal-users-container">
      <ToastContainer /> 
      <h2 className="dashboard-title">Utilisateurs internes</h2>
      <p className="subtitle">Vous pouvez modifier ou supprimer des utilisateurs ou en ajouter de nouveaux.</p>

      <div className="user-actions">
        <div className="add-user">
          <button className="add-user-btn" onClick={handleOpenAddUserModal}>
            + Ajouter un utilisateur
          </button>
        </div>
        <div className="search-filter">
          <input 
            type="text" 
            placeholder="Search user by name or email" 
            value={searchTerm} 
            onChange={handleSearchChange} 
            className="search-input"
          />
        </div>
      </div>

      <div className="filter-roles">
        <button 
          onClick={() => handleRoleFilter('')} 
          className={`filter-btn ${activeFilter === '' ? 'active-filter' : ''}`}>
          All
        </button>
        <button 
          onClick={() => handleRoleFilter('tme')} 
          className={`filter-btn ${activeFilter === 'tme' ? 'active-filter' : ''}`}>
          TME
        </button>
        <button 
          onClick={() => handleRoleFilter('exploitation')} 
          className={`filter-btn ${activeFilter === 'exploitation' ? 'active-filter' : ''}`}>
          Exploitation
        </button>
        <button 
          onClick={() => handleRoleFilter('captain')} 
          className={`filter-btn ${activeFilter === 'captain' ? 'active-filter' : ''}`}>
          Captain
        </button>
      </div>

      <table className="user-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((user) => (
            <tr key={user.id}>
              <td>{user.username}</td>
              <td>{user.email}</td>
              <td>{user.role}</td>
              <td>
                <button className="edit-btn" onClick={() => handleOpenEditUserModal(user)}>
                  modifier
                </button>
                <button className="delete-btn" onClick={() => handleDeleteUserClick(user)}>
                  supprimer
                </button>
              </td>
            </tr>
          ))}
          {filteredUsers.length === 0 && (
            <tr>
              <td colSpan="4" className="no-data">No users found</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Add User Modal */}
      {showAddUserModal && (
        <AddUserModal onClose={handleCloseAddUserModal} onAddUser={handleAddUser} />
      )}

      {/* Edit User Modal */}
      {showEditUserModal && (
        <EditUserModal 
          user={selectedUser} 
          onClose={handleCloseEditUserModal} 
          onUpdateUser={handleEditUser} 
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Confirmer la suppression</h3>
            <p>Êtes-vous sûr de vouloir supprimer cet utilisateur ?</p>
            <button onClick={handleDeleteUser}>Oui, supprimer</button>
            <button onClick={handleCancelDelete}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ListInternalUsers;
