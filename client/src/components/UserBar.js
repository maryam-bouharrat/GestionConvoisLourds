import React from 'react';
import { Image, Button, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';

export default function UserBar({ user }) {
    const navigate = useNavigate();
    const { username, email, profile } = user;

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px', backgroundColor: '#f8f9fa', height: '100vh' }}>
            <Image src={profile || '/default-avatar.png'} roundedCircle width="100" height="100" />
            <h2>{username}</h2>
            <p>{email}</p>
            <Button variant="info" onClick={() => navigate('/profile')}>Modifier Profil</Button>
            <Button variant="danger" className="mt-2" onClick={handleLogout}>Déconnexion</Button>
        </div>
    );
}
