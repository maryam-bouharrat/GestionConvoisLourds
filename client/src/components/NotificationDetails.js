import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import '../styles/NotificationDetails.css';

const NotificationDetails = () => {
    const [notification, setNotification] = useState(null);
    const [replyObject, setReplyObject] = useState(""); 
    const [replyMessage, setReplyMessage] = useState(""); 
    const [file, setFile] = useState(null); 
    const [fileName, setFileName] = useState(""); 
    const [conversation, setConversation] = useState([]);  
    const [showConversation, setShowConversation] = useState(false); 
    const { token } = useAuthStore(state => state.auth);
    const { id } = useParams();  
    const navigate = useNavigate(); 

    useEffect(() => {
        if (id) {
            fetchNotificationDetails();
        } else {
            console.error('L\'ID de la notification est indéfini.');
            navigate('/notifications');
        }
    }, [id, token]);

    const fetchNotificationDetails = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/notifications/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotification(response.data);

            await axios.put(`http://localhost:8080/api/notifications/${id}/read`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Erreur lors de la récupération de la notification:', error);
        }
    };

    const fetchConversation = async () => {
        try {
            const response = await axios.get(`http://localhost:8080/api/notifications/conversation/${notification.demande.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConversation(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération de la conversation:', error);
        }
    };

    const toggleConversation = () => {
        if (!showConversation) {
            fetchConversation();
        }
        setShowConversation(!showConversation);
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        setFileName(selectedFile ? selectedFile.name : ""); 
    };

    const handleReply = async (e) => {
        e.preventDefault();

        if (!replyObject.trim() || !replyMessage.trim()) {
            alert('Veuillez remplir l\'objet et le message avant d\'envoyer la réponse.');
            return;
        }

        const data = new FormData();
        data.append('object', replyObject);
        data.append('message', replyMessage);
        if (file) {
            data.append('file', file);
        }

        try {
            await axios.post(`http://localhost:8080/api/notifications/${id}/reply`, data, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert('Réponse envoyée avec succès');
        } catch (error) {
            console.error('Erreur lors de l\'envoi de la réponse:', error);
        }
    };

    if (!notification) {
        return <p>Chargement...</p>;
    }

    return (
        <div className="notification-details-bg">
            <div className="notification-details-container">
                <div className="notification-header sticky-header">
                    <h2>Détails de la Notification</h2>
                    <p className="notification-object"><strong>{notification.message}</strong></p>
                    <p className="notification-date">{new Date(notification.created_at).toLocaleString()}</p>
                </div>
    
                {/* Nouveau conteneur pour le contenu défilant */}
                <div className="scrollable-content">
                    <div className="notification-content">
                        {notification.demande && (
                            <p><strong>ID de la Demande:</strong> {notification.demande.id}</p>
                        )}
                        {notification.commentaire && (
                            <p><strong>Commentaire :</strong> {notification.commentaire}</p>
                        )}
                        {notification.motif_texte && (
                            <p><strong>Motif de Rejet :</strong> {notification.motif_texte}</p>
                        )}
                        {notification.motif_pdf && notification.motif_pdf.trim() !== 'null' && (
                            <a href={`http://localhost:8080/${notification.motif_pdf}`} target="_blank" rel="noopener noreferrer">
                                Voir le fichier PDF
                            </a>
                        )}
                    </div>
    
                    <button className="btn btn-secondary" onClick={toggleConversation}>
                        {showConversation ? "Masquer la discussion" : "Voir la discussion"}
                    </button>
    
                    {conversation.length > 0 && showConversation && (
                        <div className="conversation-section">
                            <h3>Conversation liée à la demande</h3>
                            <ul>
                                {conversation.map((message) => (
                                    <li key={message.id} className={message.sender.id === notification.recipient.id ? 'message-received' : 'message-sent'}>
                                        <div className="message-header">
                                            <span className="message-date">{new Date(message.created_at).toLocaleString()}</span>
                                        </div>
    
                                        <div className="message-body">
                                            <p>
                                                <strong>{message.sender.id === notification.recipient.id ? "Envoyé" : "Reçu"} :</strong> {message.message}
                                            </p>
    
                                            {message.commentaire && (
                                                <p><strong>Commentaire :</strong> {message.commentaire}</p>
                                            )}
    
                                            {message.motif_texte && (
                                                <p><strong>Motif de Refus :</strong> {message.motif_texte}</p>
                                            )}
    
                                            {message.motif_pdf && message.motif_pdf.trim() !== 'null' && (
                                                <a href={`http://localhost:8080/${message.motif_pdf}`} target="_blank" rel="noopener noreferrer">
                                                    Voir le fichier PDF
                                                </a>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
    
                    <div className="reply-section">
                        <h3>Répondre à la notification</h3>
                        <form onSubmit={handleReply}>
                            <input 
                                className="form-control" 
                                type="text" 
                                placeholder="Objet" 
                                value={replyObject}
                                onChange={(e) => setReplyObject(e.target.value)}
                            />
                            <textarea 
                                className="form-control" 
                                placeholder="Votre message" 
                                rows="4"
                                value={replyMessage}
                                onChange={(e) => setReplyMessage(e.target.value)}
                            ></textarea>
    
                            <label htmlFor="fileInput" className="upload-label">Charger un fichier PDF :</label>
                            <input 
                                type="file" 
                                id="fileInput" 
                                className="file-input" 
                                accept="application/pdf" 
                                onChange={handleFileChange}
                                style={{ display: "none" }} 
                            />
                            <label htmlFor="fileInput" className="btn btn-secondary upload-btn small-upload-btn">
                                <i className="fas fa-file-upload"></i> {/* Font Awesome File Upload Icon */}
                            </label>
                            
                            {fileName && <p className="file-name">Fichier sélectionné : {fileName}</p>}
                            
                            <button type="submit" className="btn btn-primary">Envoyer la réponse</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
    
};

export default NotificationDetails;
