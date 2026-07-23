const db = require('../backend/config/db');

async function checkUserOrg() {
  try {
    const userRes = await db.query("SELECT * FROM users WHERE email = 'pushpa@gmail.com'");
    console.log('User pushpa@gmail.com row:', userRes.rows[0]);

    if (userRes.rows.length > 0) {
      const orgRes = await db.query("SELECT * FROM organizations WHERE id = $1", [userRes.rows[0].org_id]);
      console.log('Matching organization row:', orgRes.rows);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkUserOrg();
