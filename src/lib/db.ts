// src/lib/db.ts

import { Pool } from 'pg';

const pool = new Pool({
  user: process.env.DB_USER || 'seismic_user',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'seismic_art',
  password: process.env.DB_PASSWORD || 'SIAhome-89',
  port: parseInt(process.env.DB_PORT || '5432', 10),
});

export async function query(text: string, params: (string | number | boolean | null | (string | number | boolean | null)[])[] = []) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}

export default pool;