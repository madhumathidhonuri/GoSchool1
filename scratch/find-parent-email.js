const db = require('../backend/config/db');

async function findParentEmail() {
  try {
    const res = await db.query("SELECT u.email FROM users u JOIN parents p ON p.user_id = u.id LIMIT 5");
    console.log('[PARENT EMAILS]:', res.rows);
    process.exit(0);
  } catch (err) { console.error(err); process.exit(1); }
}
findParentEmail();
