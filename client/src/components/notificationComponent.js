import { useAuthStore } from '../store/store.js';  // Assurez-vous que ce chemin est correct
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaCheckCircle, FaBell } from 'react-icons/fa';
import { useOutletContext, useNavigate } from 'react-router-dom'; // Importez useNavigate pour la redirection
import '../styles/NotificationComponent.css'; 

const NotificationComponent = () => {
    const [notifications, setNotifications] = useState([]);
    const { token } = useAuthStore(state => state.auth);
    const { updateBadgeCount } = useOutletContext();
    const navigate = useNavigate(); // Utilisez useNavigate pour la navigation

    useEffect(() => {
        fetchNotifications();
    }, [token]);

    const fetchNotifications = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(response.data);

            // Mettre à jour le nombre de notifications non lues
            updateUnreadCount(response.data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const updateUnreadCount = (notifications) => {
        const unreadCount = notifications.filter(notification => !notification.is_read).length;
        updateBadgeCount(unreadCount); // Mettre à jour le badge
    };

    // Fonction pour rediriger vers les détails de la notification
    const handleNotificationClick = (notificationId) => {
        navigate(`/captain/notification/${notificationId}`); // Redirige vers l'URL des détails
    };
    
    const handleMarkAsReadClick = async (notificationId) => {
        try {
            await axios.put(`http://localhost:8080/api/notifications/${notificationId}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Mettre à jour l'état de la notification après avoir marqué comme lu
            setNotifications((prevNotifications) => 
                prevNotifications.map((notification) => 
                    notification.id === notificationId ? { ...notification, is_read: true } : notification
                )
            );
            fetchNotifications(); // Recharger les notifications après la mise à jour
        } catch (error) {
            console.error('Error marking notification as read:', error);
        }
    };

    return (
        <div className="notification-page-background">
            <div className="notification-page">
                <div className="notification-container">
                    <h4 className="notification-title">
                        <FaBell className="bell-icon" /> Notifications
                    </h4>

                    {notifications.length === 0 ? ( // Si aucune notification, afficher un message
                        <p className="no-notifications">Aucune notification disponible</p>
                    ) : (
                        <ul className="notification-list">
                            {notifications.map(notification => (
                                <li key={notification.id} className={notification.is_read ? 'notification read' : 'notification'}>
                                    <div 
                                        className="notification-item"
                                        onClick={() => handleNotificationClick(notification.id)} // Redirection vers les détails
                                    >
                                        <FaCheckCircle className="notification-icon" /> {notification.message}
                                    </div>
                                    <p>{new Date(notification.created_at).toLocaleString()}</p>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleMarkAsReadClick(notification.id);
                                        }} 
                                        disabled={notification.is_read} 
                                        className={notification.is_read ? "lu-btn" : "mark-read-btn"}
                                    >
                                        {notification.is_read ? "LU" : "MARQUER COMME LU"}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NotificationComponent;
