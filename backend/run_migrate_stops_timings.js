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

    // 1. Rename columns
    await pool.query(`ALTER TABLE bus_stops RENAME COLUMN arrival_time TO morning_arrival_time;`);
    await pool.query(`ALTER TABLE bus_stops RENAME COLUMN departure_time TO morning_departure_time;`);

    // 2. Add evening columns
    await pool.query(`ALTER TABLE bus_stops ADD COLUMN IF NOT EXISTS evening_arrival_time TIME;`);
    await pool.query(`ALTER TABLE bus_stops ADD COLUMN IF NOT EXISTS evening_departure_time TIME;`);

    await pool.query('COMMIT');
    console.log('Migration successful: Split morning and evening timings in bus_stops.');
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
