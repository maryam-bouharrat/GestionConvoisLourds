import React, { useState, useEffect } from 'react';
import { useFormik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/store';
import { profileValidation } from '../helper/validate';
import convertToBase64 from '../helper/convert';
import useFetch from '../hooks/fetch.hook';
import { updateUser } from '../helper/helper';
import Modal from 'react-modal'; // For enlarging the image
import styles from '../styles/TmeProfile.module.css';
import toast, { Toaster } from 'react-hot-toast'; // Import toast for notifications

export default function CaptainProfile() {
    const [file, setFile] = useState();
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal for enlarged photo
    const [isLoading, setIsLoading] = useState(false); // Loading spinner for update
    const { username, profileImage, email } = useAuthStore(state => state.auth);
    const setProfileImage = useAuthStore(state => state.setProfileImage);
    const setEmail = useAuthStore(state => state.setEmail);
    const [{ apiData, serverError }] = useFetch(`/user/${username}`);
    const navigate = useNavigate();

    useEffect(() => {
        if (apiData) {
            formik.setValues({
                firstName: apiData.firstName || '',
                lastName: apiData.lastName || '',
                email: apiData.email || '',
                mobile: apiData.mobile || '',
                address: apiData.address || ''
            });
            setFile(apiData.profile || '');
            setEmail(apiData.email);
        }
    }, [apiData, setEmail]);

    const formik = useFormik({
        initialValues: {
            firstName: '',
            lastName: '',
            email: '',
            mobile: '',
            address: ''
        },
        enableReinitialize: true,
        validate: profileValidation,
        validateOnBlur: false,
        validateOnChange: false,
        onSubmit: async values => {
            setIsLoading(true); // Show spinner while updating
            values = await Object.assign(values, { profile: file || apiData?.profile || '' });
            let updatePromise = updateUser(values);

            updatePromise.then(() => {
                setIsLoading(false); // Hide spinner after updating
                setProfileImage(values.profile);
                setEmail(values.email);
                toast.success('Profile updated successfully!');
                navigate('/captain/profile');
            }).catch(error => {
                setIsLoading(false); // Hide spinner on error
                console.error('Update failed:', error);
                toast.error('Update failed!');
            });
        }
    });

    const onUpload = async e => {
        const base64 = await convertToBase64(e.target.files[0]);
        setFile(base64); // Update the displayed image after selecting a new one
    };

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
    };

    return (
        <div className={styles.tmeProfileContainer}>
            <Toaster position="top-right" reverseOrder={false} />
            <div className={styles.profileContent}>
                <div className={styles.profileHeader}>
                    <div className={styles.profileImgContainer}>
                        <div onClick={handleOpenModal}>
                            <img
                                src={file || profileImage || '/assets/default-avatar.png'}
                                alt="Profile"
                                className={styles.profileImg}
                                style={{ cursor: 'pointer' }}
                            />
                        </div>
                        <Modal
                            isOpen={isModalOpen}
                            onRequestClose={handleCloseModal}
                            contentLabel="Enlarged Profile Picture"
                            className={styles.modal}
                        >
                            <img
                                src={file || profileImage || '/assets/default-avatar.png'}
                                alt="Enlarged Profile"
                                className={styles.enlargedProfileImg}
                            />
                            <button onClick={handleCloseModal} className={styles.closeModalBtn}>
                                Close
                            </button>
                        </Modal>
                        <label htmlFor="profilePicUpload" className={styles.chooseImageBtn}>
                            Choose Another Image
                        </label>
                        <input
                            type="file"
                            id="profilePicUpload"
                            style={{ display: 'none' }} // Hide the default file input
                            onChange={onUpload}
                        />
                    </div>

                    {/* Username and email in light gray */}
                    <h1 style={{ color: '#B0B0B0', fontSize: '20px', marginTop: '10px' }}>{username}</h1>
                    <p style={{ color: '#B0B0B0', fontSize: '14px', marginTop: '-10px' }}>{email}</p>
                </div>

                <div>
                    <h2 className={styles.profileTitle}>Profile Details</h2>
                    <p className={styles.profileSubtitle}>Vous pouvez modifier les informations</p>
                </div>

                <form className={styles.profileForm} onSubmit={formik.handleSubmit}>
                    <label>Nom:</label>
                    <input {...formik.getFieldProps('lastName')} type="text" placeholder="Nom" />

                    <label>Prénom:</label>
                    <input {...formik.getFieldProps('firstName')} type="text" placeholder="Prénom" />

                    <label>Mobile:</label>
                    <input {...formik.getFieldProps('mobile')} type="text" placeholder="Mobile No." />

                    <label>Adresse:</label>
                    <input {...formik.getFieldProps('address')} type="text" placeholder="Adresse" />

                    <button className={styles.updateBtn} type="submit">
                        {isLoading ? (
                            <div className={styles.loadingSpinner}></div>
                        ) : (
                            'Update'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
