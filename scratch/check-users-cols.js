const db = require('../backend/config/db');

async function checkUsersTableCols() {
  const res = await db.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position");
  console.log('[USERS COLS]:', res.rows.map(r => r.column_name));
  process.exit(0);
}
checkUsersTableCols();
