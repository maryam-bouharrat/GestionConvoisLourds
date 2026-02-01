import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Nav } from 'react-bootstrap';
import { useAuthStore } from '../store/store';
import { FaUserEdit, FaHome, FaRoute, FaSignOutAlt, FaClipboardCheck, FaBell, FaClipboardList } from 'react-icons/fa'; // Icons for the sidebar
import '../styles/Sidebar.css';
import axios from 'axios';

import avatar from '../assets/profile.png';

export default function TmeSidebar({ badgeCount }) { 
    const navigate = useNavigate();
    const { username, email, profileImage, token } = useAuthStore(state => state.auth);
    const [unreadCount, setUnreadCount] = useState(badgeCount);  

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    const fetchUnreadNotifications = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const unreadNotifications = response.data.filter(notification => !notification.is_read);
            setUnreadCount(unreadNotifications.length);  
        } catch (error) {
            console.error('Erreur lors de la récupération des notifications non lues', error);
        }
    };

    useEffect(() => {
        fetchUnreadNotifications();
    }, [token, badgeCount]); 

    const sidebarStyle = {
        backgroundColor: '#ffffff',
        padding: '20px',
        width: '250px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        height: '100vh',
        boxShadow: '2px 0 5px rgba(0, 0, 0, 0.1)'
    };

    const profileImageStyle = {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        marginBottom: '10px'
    };

    const badgeStyle = {
        backgroundColor: 'red',
        color: 'white',
        borderRadius: '50%',
        padding: '4px 10px',
        fontSize: '12px',
        fontWeight: 'bold',
        marginLeft: '10px'
    };

    const notificationLinkStyle = {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%'
    };

    return (
        <Nav className="col-md-12 d-none d-md-block bg-light sidebar"
             activeKey="/tme"
             style={{ height: '100vh', paddingTop: '20px' }}
        >
            <div className="user-profile text-center">
                <img src={profileImage || avatar} alt="User Avatar" className="img-fluid rounded-circle" style={{ width: '80px', height: '80px' }} />
                <h5 className="mt-2">{username}</h5>
                <p>{email}</p>
            </div>

            <div className="sidebar-sticky"></div>
            <Nav.Item>
                <NavLink to="/tme/profile" className="nav-link"><FaUserEdit /> Profil</NavLink>
            </Nav.Item>
            <Nav.Item>
                <NavLink to="/tme/itineraire" className="nav-link"><FaRoute /> Gérer les Itinéraires</NavLink>
            </Nav.Item>
            <Nav.Item>
                <NavLink to="/tme/dashboard" className="nav-link"><FaClipboardList /> Gérer les demandes</NavLink>
            </Nav.Item>
            <Nav.Item>
                <NavLink to="/tme/validated-requests" className="nav-link"><FaClipboardCheck /> Demandes Validées</NavLink>
            </Nav.Item>
            <Nav.Item>
            <NavLink to="/captain/notification" className="nav-link" style={notificationLinkStyle}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <FaBell /> Notifications
                    </div>
                    {unreadCount > 0 && (
                        <span style={badgeStyle}>{unreadCount}</span>
                    )}
                </NavLink>
            </Nav.Item>
            <Nav.Item>
                <Nav.Link className="nav-link" onClick={handleLogout}><FaSignOutAlt /> Déconnexion</Nav.Link>
            </Nav.Item>
        </Nav>
    );
}
