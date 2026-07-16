const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function testInsert() {
  try {
    const orgId = '00000000-0000-0000-0000-000000000000'; // dummy uuid
    const name = 'Route A';
    const vehicle_id = null;
    const driver_id = null;
    const attendant_id = null;
    const distance = '';
    const estimated_time = '';
    const school_id = null;
    const route_code = 'RT-101';
    const route_type = 'Both';
    const status = 'Active';
    const backup_bus_id = null;
    const start_time = null;
    const end_time = null;
    const max_students = null;
    const enable_parent_notifications = false;
    const enable_student_attendance = false;
    const emergency_contact_number = null;
    const route_notes = null;

    const query = `INSERT INTO routes (
          org_id, name, vehicle_id, driver_id, attendant_id, distance, estimated_time, school_id,
          route_code, route_type, status, backup_bus_id, start_time, end_time,
          max_students, enable_parent_notifications, enable_student_attendance,
          emergency_contact_number, route_notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) RETURNING *`;
    
    const params = [
          orgId, name, vehicle_id, driver_id, attendant_id, distance, estimated_time, school_id,
          route_code, route_type, status, backup_bus_id, start_time, end_time,
          max_students, enable_parent_notifications, enable_student_attendance,
          emergency_contact_number, route_notes
        ];

    const result = await pool.query(query, params);
    console.log('Success:', result.rows[0]);
  } catch (err) {
    console.error('Error:', err);
  } finally {
    pool.end();
  }
}

testInsert();
