import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { FaUserEdit, FaUserCircle, FaUsers, FaUserShield, FaSignOutAlt, FaUserCog } from 'react-icons/fa'; // Updated icons for clarity
import avatar from '../assets/profile.png';  // Default avatar
import { useAuthStore } from '../store/store';  // To fetch auth details from store

export default function AdminSidebar() {
    const navigate = useNavigate();
    const { username, email, profileImage } = useAuthStore(state => state.auth);

    const handleLogout = () => {
        localStorage.removeItem('token');  // Clear token from local storage
        navigate('/');  // Redirect to home or login page
    };

    return (
        <Nav className="col-md-12 d-none d-md-block bg-light sidebar"
             activeKey="/admin"
             style={{ height: '100vh', paddingTop: '20px' }}
        >
            <div className="user-profile text-center">
                <img src={profileImage || avatar} alt="User Avatar" className="img-fluid rounded-circle" style={{ width: '80px', height: '80px' }} />
                <h5 className="mt-2">{username}</h5>
                <p>{email}</p>
            </div>

            <div className="sidebar-sticky"></div>
            {/* Updated icons for each section */}
            <Nav.Item>
                <NavLink to="/admin/profile" className="nav-link">
                    <FaUserCircle style={{ marginRight: '10px' }} /> Profile
                </NavLink>
            </Nav.Item>

            <Nav.Item>
                <NavLink to="/admin/dashboard" className="nav-link">
                    <FaUserShield style={{ marginRight: '10px' }} /> Demandes d'inscription
                </NavLink>
            </Nav.Item>

            <Nav.Item>
                <NavLink to="/admin/validated-requests" className="nav-link">
                    <FaUsers style={{ marginRight: '10px' }} /> Les comptes validés
                </NavLink>
            </Nav.Item>

            <Nav.Item>
                <NavLink to="/admin/InternUsers" className="nav-link">
                    <FaUserCog style={{ marginRight: '10px' }} /> Gérer les utilisateurs internes
                </NavLink>
            </Nav.Item>

            <Nav.Item>
                <Nav.Link className="nav-link" onClick={handleLogout}>
                    <FaSignOutAlt style={{ marginRight: '10px' }} /> Déconnexion
                </Nav.Link>
            </Nav.Item>
        </Nav>
    );
}
