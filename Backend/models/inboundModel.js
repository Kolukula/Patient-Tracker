// models/inboundModel.js
import { db } from '../utils/db.js';

export const createInboundVisit = async ({ patient_id, visit_type, reason_for_visit, provider }) => {
  const sql = `INSERT INTO inbound_visits (patient_id, visit_type, reason_for_visit, provider, status, checked_in_at)
               VALUES (?, ?, ?, ?, 'checked_in', NOW())`;
  const [result] = await db.execute(sql, [patient_id, visit_type, reason_for_visit || null, provider || null]);
  const id = result.insertId;
  const [rows] = await db.execute(`SELECT * FROM inbound_visits WHERE id = ?`, [id]);
  return rows[0];
};

// export const getTodaysInbound = async ({ status, visit_type, q, limit = 200 }) => {
//   // filter for today's date (based on checked_in_at)
//   let where = `DATE(checked_in_at) = CURDATE()`;
//   const params = [];
//   if (status) {
//     where += ` AND status = ?`;
//     params.push(status);
//   }
//   if (visit_type) {
//     where += ` AND visit_type = ?`;
//     params.push(visit_type);
//   }
//   if (q) {
//     where += ` AND (reason_for_visit LIKE ? OR provider LIKE ? OR EXISTS (SELECT 1 FROM patients p WHERE p.id = inbound_visits.patient_id AND (p.first_name LIKE ? OR p.last_name LIKE ? OR p.normalized_phones LIKE ?)))`;
//     const likeQ = `%${q}%`;
//     params.push(likeQ, likeQ, likeQ, likeQ, `%${q.replace(/\D/g,'')}%`);
//   }
//   const sql = `SELECT iv.*, p.first_name, p.last_name, p.phones
//                FROM inbound_visits iv
//                JOIN patients p ON p.id = iv.patient_id
//                WHERE ${where}
//                ORDER BY checked_in_at ASC
//                LIMIT ?`;
//   params.push(Number(limit));
//   const [rows] = await db.execute(sql, params);
//   return rows;
// };


export const getTodaysInbound = async ({ status, visit_type, q }) => {
  let where = `DATE(iv.checked_in_at) = CURDATE()`;
  const params = [];

  if (status) {
    where += ` AND iv.status = ?`;
    params.push(status);
  }

  if (visit_type) {
    where += ` AND iv.visit_type = ?`;
    params.push(visit_type);
  }

  if (q) {
    const like = `%${q}%`;
    const normalized = `%${q.replace(/\D/g, "")}%`;

    where += `
      AND (
        iv.reason_for_visit LIKE ?
        OR iv.provider LIKE ?
        OR EXISTS (
          SELECT 1 
          FROM patients p 
          WHERE p.id = iv.patient_id
            AND (
              p.first_name LIKE ?
              OR p.last_name LIKE ?
              OR p.normalized_phones LIKE ?
            )
        )
      )
    `;

    params.push(like, like, like, like, normalized);
  }

  const sql = `
    SELECT iv.*, p.first_name, p.last_name, p.phones
    FROM inbound_visits iv
    JOIN patients p ON p.id = iv.patient_id
    WHERE ${where}
    ORDER BY iv.checked_in_at ASC
  `;

  const [rows] = await db.execute(sql, params);
  return rows;
};



export const getInboundById = async (id) => {
  const [rows] = await db.execute(`SELECT * FROM inbound_visits WHERE id = ?`, [id]);
  return rows[0] || null;
};

export const updateVisitStatusWithVersion = async ({ id, newStatus, version, setTimestamps = {} }) => {
  // optimistic lock: check version in WHERE and increment version on success
  const updates = [];
  const params = [];

  updates.push(`status = ?`);
  params.push(newStatus);

  if (setTimestamps.seen_by_provider_at) {
    updates.push(`seen_by_provider_at = ?`);
    params.push(setTimestamps.seen_by_provider_at);
  }
  if (setTimestamps.completed_at) {
    updates.push(`completed_at = ?`);
    params.push(setTimestamps.completed_at);
  }
  // increment version
  updates.push(`version = version + 1`);

  const sql = `UPDATE inbound_visits
               SET ${updates.join(', ')}, updated_at = NOW()
               WHERE id = ? AND version = ?`;
  params.push(id, version);

  const [result] = await db.execute(sql, params);
  return result.affectedRows; // if 0 => version mismatch
};
