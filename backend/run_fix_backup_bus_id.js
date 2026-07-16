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

    // Drop the integer column
    await pool.query('ALTER TABLE route_allocations DROP COLUMN backup_bus_id;');
    // Re-add it as UUID
    await pool.query('ALTER TABLE route_allocations ADD COLUMN backup_bus_id UUID REFERENCES vehicles(id) ON DELETE SET NULL;');

    await pool.query('COMMIT');
    console.log('Migration successful: Changed backup_bus_id to UUID.');
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
