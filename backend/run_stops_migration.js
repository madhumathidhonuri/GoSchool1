const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function migrate() {
  try {
    await pool.query('BEGIN');
    
    // Add new columns to bus_stops
    await pool.query(`
      ALTER TABLE bus_stops 
      ADD COLUMN IF NOT EXISTS stop_code VARCHAR,
      ADD COLUMN IF NOT EXISTS school_id UUID,
      ADD COLUMN IF NOT EXISTS status VARCHAR DEFAULT 'Active',
      ADD COLUMN IF NOT EXISTS address VARCHAR,
      ADD COLUMN IF NOT EXISTS landmark VARCHAR,
      ADD COLUMN IF NOT EXISTS estimated_waiting_time VARCHAR;
    `);

    await pool.query('COMMIT');
    console.log('Migration completed successfully!');
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
