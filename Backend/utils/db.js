
// utils/db.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config({ override: true });

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'patient_inbound',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});  

export const db = pool;

export const testDB = async () => {
  try {
    await db.query('SELECT 1');
    console.log('MySQL connected');
  } catch (err) {
    console.error('MySQL connection failed:', err);
    process.exit(1);
  }
};
