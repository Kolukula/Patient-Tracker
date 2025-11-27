// models/patientModel.js
import { db } from '../utils/db.js';
import { normalizePhonesFromInput } from '../utils/phone.js';

export const createPatient = async ({ first_name, last_name, dob, phones, email, medical_alerts }) => {
  const phonesStr = Array.isArray(phones) ? phones.join(',') : (phones || '');
  const normalizedArr = normalizePhonesFromInput(phones);
  const normalizedPhonesStr = normalizedArr.join(',');
  const sql = `INSERT INTO patients (first_name, last_name, dob, phones, normalized_phones, email, medical_alerts)
               VALUES (?, ?, ?, ?, ?, ?, ?);`;
  const [result] = await db.execute(sql, [first_name, last_name || null, dob || null, phonesStr, normalizedPhonesStr, email || null, medical_alerts || null]);
  // return created patient id
  return { id: result.insertId };
};

export const findPatientsByPhonePartial = async (phoneQuery) => {
  // normalize the query
  const normalized = phoneQuery.replace(/[^\d]/g, '');
  if (!normalized) return [];
  // Use FULLTEXT match if available
  // Fallback: use LIKE
  const sqlFulltext = `SELECT id, first_name, last_name, dob, phones
                       FROM patients
                       WHERE MATCH(normalized_phones) AGAINST (? IN BOOLEAN MODE)
                       LIMIT 50;`;
  try {
    const [rows] = await db.execute(sqlFulltext, [normalized + '*']);
    if (rows.length) return rows;
  } catch (err) {
    // ignore fulltext errors and fall back
  }
  // fallback LIKE
  const sqlLike = `SELECT id, first_name, last_name, dob, phones
                   FROM patients
                   WHERE normalized_phones LIKE ?
                   LIMIT 50;`;
  const [rows] = await db.execute(sqlLike, ['%' + normalized + '%']);
  return rows;
};

export const getPatientByIdWithLastVisits = async (id) => {
  const [patients] = await db.execute(`SELECT * FROM patients WHERE id = ? LIMIT 1`, [id]);
  if (!patients || patients.length === 0) return null;
  const patient = patients[0];
  const [visits] = await db.execute(
    `SELECT id, visit_type, status, reason_for_visit, checked_in_at
     FROM inbound_visits WHERE patient_id = ? ORDER BY checked_in_at DESC LIMIT 5`, [id]
  );
  patient.last_visits = visits;
  return patient;
};

