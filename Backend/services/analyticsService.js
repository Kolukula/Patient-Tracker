// services/analyticsService.js
import { db } from '../utils/db.js';

export const dailyIntakeLast7Days = async () => {
  const sql = `
    SELECT DATE(checked_in_at) as day, COUNT(*) as arrivals
    FROM inbound_visits
    WHERE checked_in_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
    GROUP BY day
    ORDER BY day ASC;
  `;
  const [rows] = await db.query(sql);
  return rows;
};

export const todaysMetrics = async () => {
  // today's totals and walk-in vs appointment
  const sql = `
    SELECT 
      SUM(1) as total,
      SUM(visit_type='walk_in') as walkins,
      SUM(visit_type='appointment') as appointments
    FROM inbound_visits
    WHERE DATE(checked_in_at) = CURDATE();
  `;
  const [[totals]] = await db.query(sql);
  // repeat patient rate
  const repeatSql = `
    SELECT COUNT(DISTINCT patient_id) as todays_unique,
           SUM(prev_count>0) as repeat_count
    FROM (
      SELECT iv.patient_id, (SELECT COUNT(*) FROM inbound_visits iv2 WHERE iv2.patient_id = iv.patient_id AND DATE(iv2.checked_in_at) < CURDATE()) as prev_count
      FROM inbound_visits iv
      WHERE DATE(iv.checked_in_at) = CURDATE()
      GROUP BY iv.patient_id
    ) t;
  `;
  const [rrows] = await db.query(repeatSql);
  const todays_unique = rrows[0].todays_unique || 0;
  const repeat_count = rrows[0].repeat_count || 0;
  const repeat_rate = todays_unique ? (repeat_count / todays_unique) * 100 : 0;

  return { totals, repeat_rate };
};

export const flowEfficiencyLast7Days = async () => {
  // average wait time for last 7 days and percent completed within 30 min
  const avgWaitSql = `
    SELECT DATE(checked_in_at) as day,
      AVG(TIMESTAMPDIFF(SECOND, checked_in_at, seen_by_provider_at))/60 as avg_wait_minutes,
      SUM(TIMESTAMPDIFF(SECOND, checked_in_at, completed_at) <= 1800) as completed_within_30,
      COUNT(*) as total
    FROM inbound_visits
    WHERE checked_in_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      AND seen_by_provider_at IS NOT NULL
    GROUP BY day
    ORDER BY day;
  `;
  const [rows] = await db.query(avgWaitSql);

  // compute percentage of patients completed within 30 minutes across last 7 days
  let totalCompletedWithin30 = 0;
  let totalConsidered = 0;
  rows.forEach(r => {
    totalCompletedWithin30 += r.completed_within_30 || 0;
    totalConsidered += r.total || 0;
  });
  const pctWithin30 = totalConsidered ? (totalCompletedWithin30 / totalConsidered) * 100 : 0;
  return { per_day: rows, pctWithin30 };
};
