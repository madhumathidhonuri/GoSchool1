const { Pool } = require('pg');
const env = require('../backend/config/env');

const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASS,
});

async function alter() {
  try {
    console.log(`Connecting to: ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
    
    // Drop the old role check constraint
    await pool.query('ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check');
    
    // Add the expanded check constraint supporting school_admin
    await pool.query(`
      ALTER TABLE users 
      ADD CONSTRAINT users_role_check 
      CHECK (role IN ('superadmin', 'dealer', 'customer', 'school_admin'))
    `);
    
    console.log('Successfully expanded users_role_check constraint to support school_admin!');
  } catch (err) {
    console.error('Alter failed:', err.message);
  } finally {
    await pool.end();
  }
}

alter();
