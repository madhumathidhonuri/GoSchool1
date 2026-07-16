const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function migrate() {
  const sql = `
    ALTER TABLE routes 
      ADD COLUMN IF NOT EXISTS vehicle_id UUID,
      ADD COLUMN IF NOT EXISTS driver_id UUID,
      ADD COLUMN IF NOT EXISTS attendant_id UUID,
      ADD COLUMN IF NOT EXISTS school_id UUID,
      ADD COLUMN IF NOT EXISTS distance VARCHAR(50),
      ADD COLUMN IF NOT EXISTS estimated_time VARCHAR(50);
  `;
  try {
    await pool.query(sql);
    console.log('Migration successful: Added missing columns');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
