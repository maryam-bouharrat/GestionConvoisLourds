import React, { useState } from 'react';
import '../styles/EditUserModal.css'; // Ensure you create this file and apply styles

const EditUserModal = ({ user, onClose, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    mobile: user.mobile,
    address: user.address,
    role: user.role,
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = () => {
    onUpdateUser(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Modifier l'utilisateur</h2>
        <form className="modal-form">
          <input 
            type="text" 
            name="username" 
            placeholder="Username" 
            value={formData.username} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <input 
            type="text" 
            name="firstName" 
            placeholder="First Name" 
            value={formData.firstName} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <input 
            type="text" 
            name="lastName" 
            placeholder="Last Name" 
            value={formData.lastName} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <input 
            type="email" 
            name="email" 
            placeholder="Email" 
            value={formData.email} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <input 
            type="text" 
            name="mobile" 
            placeholder="Mobile" 
            value={formData.mobile} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <input 
            type="text" 
            name="address" 
            placeholder="Address" 
            value={formData.address} 
            onChange={handleInputChange} 
            className="input-field"
          />
          <select 
            name="role" 
            value={formData.role} 
            onChange={handleInputChange} 
            className="input-field"
          >
            <option value="tme">TME</option>
            <option value="exploitation">Exploitation</option>
            <option value="captain">Captain</option>
          </select>
          <div className="modal-actions">
            <button type="button" onClick={handleSubmit} className="save-btn">
              Enregistrer
            </button>
            <button type="button" onClick={onClose} className="cancel-btn">
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserModal;
