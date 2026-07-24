const db = require('../backend/config/db');

async function checkCols() {
  try {
    const res = await db.query("SELECT * FROM vehicles LIMIT 1");
    console.log('[VEHICLES COLS]:', Object.keys(res.rows[0] || {}));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkCols();
