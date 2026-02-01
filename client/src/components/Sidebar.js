import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { FaUserEdit, FaHome, FaPlus, FaSignOutAlt } from 'react-icons/fa';
import { useAuthStore } from '../store/store';
import avatar from '../assets/profile.png';
import '../styles/Sidebar.css';

export default function Sidebar() {
    const navigate = useNavigate();
    const { username, email, profileImage } = useAuthStore(state => state.auth);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <Nav className="sidebar" activeKey="/demandes">
            <div className="user-profile text-center">
                <img src={profileImage || avatar} alt="User Avatar" className="profile-img" />
                <h5 className="username-text">{username}</h5>
                <p className="email-text">{email}</p>
            </div>

            <div className="sidebar-links">
                <Nav.Item>
                    <NavLink to="/profile" className="nav-link"><FaUserEdit /> Profil</NavLink>
                </Nav.Item>
                <Nav.Item>
                    <NavLink to="/demandes" className="nav-link"><FaHome /> Demandes</NavLink>
                </Nav.Item>
                <Nav.Item>
                    <NavLink to="/demandes/nouvelle-demande" className="nav-link"><FaPlus /> Créer une Demande</NavLink>
                </Nav.Item>
            </div>

            <Nav.Item className="logout-item">
                <Nav.Link className="nav-link" onClick={handleLogout}><FaSignOutAlt /> Déconnexion</Nav.Link>
            </Nav.Item>
        </Nav>
    );
}
