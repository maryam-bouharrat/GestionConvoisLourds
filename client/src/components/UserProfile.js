import React from 'react';
import { Image } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import '../styles/UserProfile.css';

const UserProfile = ({ user }) => {
    const navigate = useNavigate();

    if (!user) {
        return null;
    }

    return (
        <div className="user-profile">
            <Image src={user.profile || '/default-avatar.png'} roundedCircle width="80" height="80" />
            <h5>{user.username}</h5>
            <p>{user.email}</p>
        </div>
    );
};

export default UserProfile;
