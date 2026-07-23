const { Pool } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const pool = new Pool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS
});

async function check() {
  try {
    console.log('--- ALL USERS ---');
    const u = await pool.query('SELECT id, email, role, org_id FROM users');
    console.log(u.rows);

    console.log('\n--- NEW DEVICE ---');
    const d = await pool.query("SELECT id, device_id, org_id FROM devices WHERE device_id = '12345678901234'");
    console.log(d.rows);

    console.log('\n--- NEW VEHICLE ---');
    const v = await pool.query("SELECT id, imei, name, org_id FROM vehicles WHERE imei = '12345678901234'");
    console.log(v.rows);

    console.log('\n--- ALL ORGANIZATIONS ---');
    const o = await pool.query('SELECT id, name, type, parent_id FROM organizations');
    console.log(o.rows);

    console.log('\n--- ALL SCHOOLS ---');
    const s = await pool.query('SELECT id, name, org_id FROM schools');
    console.log(s.rows);

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

check();
