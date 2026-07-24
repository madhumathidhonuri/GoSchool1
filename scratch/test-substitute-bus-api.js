const db = require('../backend/config/db');

async function testSubApi() {
  try {
    const parentRes = await db.query("SELECT id FROM parents WHERE email = 'pushpa.parent@goschool.com' LIMIT 1");
    const parentId = parentRes.rows[0].id;

    const childrenRes = await db.query(
      `SELECT st.name, v.name as vehicle_name, v.substitute_vehicle_name, v.substitute_vehicle_plate, v.is_substitute_active, v.substitute_reason
       FROM students st
       LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
       WHERE st.parent_id = $1`,
      [parentId]
    );

    console.log('[VERIFY] Parent Children Vehicle Status:', childrenRes.rows);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testSubApi();
