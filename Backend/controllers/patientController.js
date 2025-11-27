// controllers/patientController.js
import * as patientModel from '../models/patientModel.js';
import * as inboundModel from '../models/inboundModel.js';
import { normalizePhonesFromInput } from '../utils/phone.js';
import { db } from '../utils/db.js';


export const createPatient = async (req, res) => {
  try {
    const { first_name, last_name, dob, phones, email, medical_alerts } = req.body;
    if (!first_name || !phones) {
      return res.status(400).json({ error: 'first_name and phones are required' });
    }
    const result = await patientModel.createPatient({ first_name, last_name, dob, phones, email, medical_alerts });
    // fetch patient + return
    const patient = await patientModel.getPatientByIdWithLastVisits(result.id);
    return res.status(201).json(patient);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
};

export const searchPatientsByPhone = async (req, res) => {
  try {
    const q = req.query.phone;
    if (!q) return res.status(400).json({ error: 'phone query required' });
    const rows = await patientModel.findPatientsByPhonePartial(q);
    if (rows.length === 0) {
      return res.json({ results: [], message: 'no_match' });
    }
    // for each patient attach last 5 visits
    const results = await Promise.all(rows.map(async (p) => {
      const full = await patientModel.getPatientByIdWithLastVisits(p.id);
      return full;
    }));
    return res.json({ results });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
};

export const getAllPatientsController = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, first_name, last_name, dob, phones, email FROM patients ORDER BY created_at DESC"
    );

    // attach last 5 visits for each patient
    const enriched = await Promise.all(
      rows.map(async (p) => {
        const full = await patientModel.getPatientByIdWithLastVisits(p.id);
        return full;
      })
    );

    res.json({ results: enriched });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'server_error' });
  }
};

