// routes/patientRoutes.js
import express from 'express';
import { createPatient, searchPatientsByPhone, getAllPatientsController } from '../controllers/patientController.js';

const router = express.Router();

router.post('/patients', createPatient); // Create patient
router.get('/patients', searchPatientsByPhone); // ?phone=...
router.get('/patients/all', getAllPatientsController);


export default router;

