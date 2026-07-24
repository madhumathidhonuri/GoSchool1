const db = require('../backend/config/db');

async function checkPushpa() {
  try {
    const parentRes = await db.query("SELECT * FROM parents WHERE name ILIKE '%Pushpa%' OR phone = '9951493079'");
    console.log('Parent Pushpa record:', parentRes.rows);

    if (parentRes.rows.length > 0) {
      const p = parentRes.rows[0];
      await db.query("UPDATE students SET parent_id = $1 WHERE parent_phone = $2 OR parent_name ILIKE '%Pushpa%'", [p.id, p.phone]);
      const students = await db.query('SELECT id, name, parent_id, parent_name, parent_phone, assigned_vehicle_id FROM students');
      console.log('\nUpdated students in database:', students.rows);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkPushpa();
