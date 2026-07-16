const db = require('./config/db');
async function check() {
  try {
    const v = await db.query('SELECT * FROM vehicles');
    console.log('Vehicles:', v.rows);
    const u = await db.query("SELECT email, org_id, role FROM users WHERE role IN ('superadmin', 'school_admin')");
    console.log('Users:', u.rows);
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
check();
