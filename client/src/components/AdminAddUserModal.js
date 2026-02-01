import React, { useState } from 'react';
import '../styles/AddUserModal.css';  // Assuming this is your CSS file for the modal
import { toast } from 'react-toastify';  // For displaying error/success messages

const AddUserModal = ({ onClose, onAddUser }) => {
  const [formData, setFormData] = useState({
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    mobile: '',
    address: '',
    role: 'tme',  // Default to 'tme'
  });

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = () => {
    const { username, password } = formData;

    // Check if both username and password are filled
    if (!username || !password) {
      toast.error("Veuillez remplir les champs 'Nom d'utilisateur' et 'Mot de passe'");
      return; // Stop the form submission if validation fails
    }

    onAddUser(formData);  // Call the function passed as a prop to add the user
    toast.success('Utilisateur ajouté avec succès!');
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Ajouter un nouvel utilisateur</h2>
        <div className="modal-scroll"> {/* Added scrollable content */}
          <form className="modal-form">
            <div className="form-group">
              <input 
                type="text" 
                name="username" 
                placeholder="Nom d'utilisateur" 
                value={formData.username} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="text" 
                name="firstName" 
                placeholder="Prénom" 
                value={formData.firstName} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="text" 
                name="lastName" 
                placeholder="Nom" 
                value={formData.lastName} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="email" 
                name="email" 
                placeholder="Email" 
                value={formData.email} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="password" 
                name="password" 
                placeholder="Mot de passe" 
                value={formData.password} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="text" 
                name="mobile" 
                placeholder="Téléphone" 
                value={formData.mobile} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <input 
                type="text" 
                name="address" 
                placeholder="Adresse" 
                value={formData.address} 
                onChange={handleInputChange} 
                className="form-input"
              />
            </div>
            <div className="form-group">
              <select name="role" value={formData.role} onChange={handleInputChange} className="form-select">
                <option value="tme">TME</option>
                <option value="exploitation">Exploitation</option>
                <option value="captain">Captain</option>
              </select>
            </div>
          </form>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={handleSubmit}>Ajouter</button>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  );
};

export default AddUserModal;
