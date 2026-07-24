const db = require('../backend/config/db');

async function checkParentUser() {
  const res = await db.query("SELECT u.id, u.email, u.username, u.role FROM users u WHERE u.email = 'pushpa.parent@goschool.com' LIMIT 1");
  console.log('[USER]:', res.rows[0]);
  process.exit(0);
}
checkParentUser();
