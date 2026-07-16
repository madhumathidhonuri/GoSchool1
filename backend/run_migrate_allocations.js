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

    // 1. Create the new table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS route_allocations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        route_id UUID REFERENCES routes(id) ON DELETE CASCADE,
        vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
        driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
        attendant_id UUID REFERENCES bus_attendants(id) ON DELETE SET NULL,
        backup_bus_id INTEGER,
        start_time VARCHAR(20),
        end_time VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Migrate existing data
    await pool.query(`
      INSERT INTO route_allocations (route_id, vehicle_id, driver_id, attendant_id, backup_bus_id, start_time, end_time)
      SELECT id, vehicle_id, driver_id, attendant_id, backup_bus_id, start_time, end_time
      FROM routes
      WHERE vehicle_id IS NOT NULL;
    `);

    // 3. Remove columns from routes
    await pool.query(`
      ALTER TABLE routes
        DROP COLUMN IF EXISTS vehicle_id,
        DROP COLUMN IF EXISTS driver_id,
        DROP COLUMN IF EXISTS attendant_id,
        DROP COLUMN IF EXISTS start_time,
        DROP COLUMN IF EXISTS end_time,
        DROP COLUMN IF EXISTS backup_bus_id;
    `);

    await pool.query('COMMIT');
    console.log('Migration successful: Decoupled routes and vehicles.');
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
