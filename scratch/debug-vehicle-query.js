const db = require('../backend/config/db');

async function debug() {
  const userId = '52b3e3d2-e043-4a34-a2d0-c3cbc867fdfa';
  const res = await db.query(`
    SELECT v.id, v.name, v.plate, v.imei
    FROM vehicles v
    WHERE v.is_active = TRUE AND v.id IN (
      SELECT st.assigned_vehicle_id 
      FROM students st
      JOIN parents p ON (st.parent_id = p.id OR st.parent_phone = p.phone OR st.email = p.email)
      WHERE p.user_id = $1 OR p.email = (SELECT email FROM users WHERE id = $1) OR p.phone = (SELECT phone FROM users WHERE id = $1)
    )
  `, [userId]);

  console.log('Query result:', res.rows);
  process.exit(0);
}

debug();
