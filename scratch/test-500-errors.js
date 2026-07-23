const db = require('../backend/config/db');

async function testEndpoints() {
  const req = { user: { role: 'principal', orgId: 'a0000000-0000-0000-0000-000000000001', userId: '782126e3-a745-4cd4-b1a4-7516f8e07ddb' } };

  console.log('--- 1. Testing GET /students ---');
  try {
    const result = await db.query(`
      SELECT st.*, 
             s.name as school_name,
             r.name as route_name,
             COALESCE(NULLIF(v.plate, ''), v.name) as vehicle_number,
             v.driver_name,
             v.driver_phone as driver_mobile,
             p.name as pickup_stop_name,
             p.morning_arrival_time as pickup_time,
             d.name as drop_stop_name,
             d.evening_arrival_time as drop_time
      FROM students st
      LEFT JOIN schools s ON st.school_id = s.id
      LEFT JOIN routes r ON st.assigned_route_id = r.id
      LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
      LEFT JOIN bus_stops p ON st.pickup_stop_id = p.id
      LEFT JOIN bus_stops d ON st.drop_stop_id = d.id
      WHERE st.org_id = $1
      ORDER BY st.created_at DESC
    `, [req.user.orgId]);
    console.log('Students count:', result.rows.length);
  } catch (err) {
    console.error('STUDENTS QUERY FAILED:', err.message);
  }

  console.log('\n--- 2. Testing GET /parents ---');
  try {
    const result = await db.query(`
      SELECT p.*,
             (SELECT COUNT(*) FROM students st WHERE st.parent_phone = p.phone) as total_students
      FROM parents p
      WHERE p.org_id = $1
      ORDER BY p.created_at DESC
    `, [req.user.orgId]);
    console.log('Parents count:', result.rows.length);
  } catch (err) {
    console.error('PARENTS QUERY FAILED:', err.message);
  }

  console.log('\n--- 3. Testing GET /routes ---');
  try {
    const result = await db.query(`
      SELECT r.*,
             COALESCE(NULLIF(v.plate, ''), v.name) as vehicle_number,
             v.name as bus_name,
             v.driver_name as driver_name,
             v.driver_phone as driver_phone,
             ba.name as attendant_name,
             ba.phone as attendant_phone,
             (SELECT COUNT(*) FROM bus_stops bs WHERE bs.route_id = r.id) as total_stops,
             (SELECT COUNT(*) FROM students st WHERE st.assigned_route_id = r.id) as total_students
      FROM routes r
      LEFT JOIN vehicles v ON r.vehicle_id = v.id
      LEFT JOIN bus_attendants ba ON r.attendant_id = ba.id
      WHERE r.org_id = $1
      ORDER BY r.created_at DESC
    `, [req.user.orgId]);
    console.log('Routes count:', result.rows.length);
  } catch (err) {
    console.error('ROUTES QUERY FAILED:', err.message);
  }

  console.log('\n--- 4. Testing GET /stops ---');
  try {
    const result = await db.query(`
      SELECT bs.*,
             r.name as route_name,
             (SELECT COUNT(*) FROM students st WHERE st.pickup_stop_id = bs.id OR st.drop_stop_id = bs.id) as total_students
      FROM bus_stops bs
      LEFT JOIN routes r ON bs.route_id = r.id
      WHERE r.org_id = $1
      ORDER BY bs.created_at DESC
    `, [req.user.orgId]);
    console.log('Stops count:', result.rows.length);
  } catch (err) {
    console.error('STOPS QUERY FAILED:', err.message);
  }

  process.exit(0);
}

testEndpoints();
