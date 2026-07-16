const { Pool } = require('pg');
const env = require('../backend/config/env');

const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASS,
});

async function check() {
  try {
    console.log(`Connecting to: ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME} as ${env.DB_USER}`);
    
    const ver = await pool.query('SELECT version()');
    console.log('Postgres Version:', ver.rows[0].version);

    const tables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('Tables found:', tables.rows.map(r => r.table_name).join(', '));
  } catch (err) {
    console.error('Connection Error:', err.message);
  } finally {
    await pool.end();
  }
}

check();
