const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function resetParentPw() {
  const hash = await bcrypt.hash('parent123', 10);
  await db.query("UPDATE users SET password = $1 WHERE email = 'pushpa.parent@goschool.com'", [hash]);
  console.log('[RESET] parent password reset to parent123');
  process.exit(0);
}
resetParentPw();
