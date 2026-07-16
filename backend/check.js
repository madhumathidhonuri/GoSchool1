const { findAll } = require('./models/vehicleModel');
const db = require('./config/db');

async function check() {
  try {
    const o = await db.query("SELECT * FROM organizations WHERE id = 'a0000000-0000-0000-0000-000000000001'");
    console.log('ORG:', o.rows);
    const vls = await db.query("SELECT * FROM vehicle_latest_state");
    console.log('VLS:', vls.rows);
    const v = await db.query("SELECT * FROM vehicles");
    console.log('V:', v.rows);
  } catch (e) {
    console.error(e);
  }
  process.exit(0);
}
check();
