// controllers/inboundController.js
import { db } from '../utils/db.js';
import * as inboundModel from '../models/inboundModel.js';
import * as patientModel from '../models/patientModel.js';

export const createInbound = async (req, res) => {
  try {
    const { patient_id, visit_type, reason_for_visit, provider } = req.body;
    if (!patient_id || !visit_type) return res.status(400).json({ error: 'patient_id and visit_type required' });
    // ensure patient exists
    const patient = await patientModel.getPatientByIdWithLastVisits(patient_id);
    if (!patient) return res.status(404).json({ error: 'patient_not_found' });
    const visit = await inboundModel.createInboundVisit({ patient_id, visit_type, reason_for_visit, provider });
    return res.status(201).json(visit);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status, version } = req.body;
    if (!status || !version) return res.status(400).json({ error: 'status and version required' });

    const setTimestamps = {};
    if (status === 'with_provider') setTimestamps.seen_by_provider_at = new Date();
    if (status === 'completed') setTimestamps.completed_at = new Date();

    const affected = await inboundModel.updateVisitStatusWithVersion({ id, newStatus: status, version: Number(version), setTimestamps });
    if (affected === 0) {
      return res.status(409).json({ error: 'version_mismatch', message: 'Visit was updated by someone else. Refresh and retry.' });
    }
    const updated = await inboundModel.getInboundById(id);
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
};


export const todaysList = async (req, res) => {
  try {
    const { status, visit_type, q } = req.query;

    const rows = await inboundModel.getTodaysInbound({
      status,
      visit_type,
      q,
      limit: 200
    });

    return res.json({ results: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server_error' });
  }
};


