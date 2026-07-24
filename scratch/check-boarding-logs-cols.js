const db = require('../backend/config/db');

async function checkBoardingLogsCols() {
  const res = await db.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'student_boarding_logs' ORDER BY ordinal_position");
  console.log('[BOARDING LOGS COLS]:', res.rows.map(r => r.column_name));
  process.exit(0);
}
checkBoardingLogsCols();
