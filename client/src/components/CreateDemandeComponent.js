import React, { useState } from 'react';
import { useFormik } from 'formik';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { Form, Button, Container, Row, Col } from 'react-bootstrap';
import styles from '../styles/CreateDemande.module.css'; // Assurez-vous que le chemin d'importation est correct

const createDemande = async (values) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Token not found');
    }

    const response = await axios.post('http://localhost:8080/api/demandes', values, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    return response.data;
  } catch (error) {
    console.error('Error creating demande:', error.response ? error.response.data : error.message);
    throw error;
  }
};

const CreateDemandeComponent = () => {
  const navigate = useNavigate();
  // Déclarez 'file' et 'setFile' avec useState
  const [file, setFile] = useState(null);

  const formik = useFormik({
    initialValues: {
      matricule_remorque: '',
      nombre_essieux_arriere: '',
      espacement_essieux: '',
      fiche_technique: '',
      poids_total_tonnes: '',
      longueur_m: '',
      largeur_m: '',
      hauteur_m: '',
      type_operation: '',
      point_sortie: '',
      date_operation: '',
      demandeur: '',
      telephone: '',
      email_client: '',
      nom_societe: ''
    },
    onSubmit: async values => {
      try {
        const response = await createDemande(values);
        toast.success('Demande créée avec succès');
        navigate('/demandes');
      } catch (error) {
        toast.error('Erreur lors de la création de la demande');
      }
    }
  });

  // Définition de la fonction handleFileChange
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setFile(reader.result); // Mettez à jour le fichier
      formik.setFieldValue('fiche_technique', reader.result);
    };
    reader.readAsDataURL(file);
  };
  return (
    <div className={styles.formContainer}>
      <Toaster position='top-center' reverseOrder={false}></Toaster>
      <div className={styles.formWrapper}>
        <h1 className={styles.formTitle}>Créer une nouvelle demande</h1>
        <Form onSubmit={formik.handleSubmit}>
          <div className={styles.formSection}>
            <h2 className={styles.sectionTitle}>Information sur le convoi</h2>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Matricule du remorque</Form.Label>
                  <Form.Control type="text" {...formik.getFieldProps('matricule_remorque')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Nombre d'essieux arrière</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('nombre_essieux_arriere')} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Espacement essieux</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('espacement_essieux')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Fiche Technique</Form.Label>
                  <Form.Control type="file" onChange={handleFileChange} className={styles.fileInput} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Poids total (t)</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('poids_total_tonnes')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Longueur (m)</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('longueur_m')} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Largeur (m)</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('largeur_m')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Hauteur (m)</Form.Label>
                  <Form.Control type="number" {...formik.getFieldProps('hauteur_m')} />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className={styles.formSection}>
            <h2 className={styles.sectionTitle}>Information sur l'opération</h2>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Type d'opération</Form.Label>
                  <Form.Control type="text" {...formik.getFieldProps('type_operation')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Point de sortie</Form.Label>
                  <Form.Select {...formik.getFieldProps('point_sortie')}>
                    <option value="">Sélectionner le point de sortie</option>
                    <option value="TM1">TM1</option>
                    <option value="TM2">TM2</option>
                    <option value="PPR">PPR</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Date d'opération</Form.Label>
                  <Form.Control type="date" {...formik.getFieldProps('date_operation')} />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <div className={styles.formSection}>
            <h2 className={styles.sectionTitle}>Information sur le client</h2>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Demandeur</Form.Label>
                  <Form.Control type="text" {...formik.getFieldProps('demandeur')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Téléphone</Form.Label>
                  <Form.Control type="text" {...formik.getFieldProps('telephone')} />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Email du client</Form.Label>
                  <Form.Control type="email" {...formik.getFieldProps('email_client')} />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className={styles.formGroup}>
                  <Form.Label>Nom de la société</Form.Label>
                  <Form.Control type="text" {...formik.getFieldProps('nom_societe')} />
                </Form.Group>
              </Col>
            </Row>
          </div>

          <Button type="submit" className="mt-3">Créer</Button>
        </Form>
      </div>
    </div>
  );
};

export default CreateDemandeComponent;
