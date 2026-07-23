const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function syncPushpa() {
  try {
    const parents = await db.query('SELECT * FROM parents');
    console.log(`Found ${parents.rows.length} parent records in DB.`);

    const salt = await bcrypt.genSalt(10);
    const pass123 = await bcrypt.hash('password123', salt);

    for (const p of parents.rows) {
      const email = p.email && p.email.trim() ? p.email.toLowerCase().trim() : `${p.phone.replace(/\D/g, '')}@parent.local`;
      const phone = p.phone;

      const uRes = await db.query(
        `INSERT INTO users (org_id, email, password, role, name, phone)
         VALUES ($1, $2, $3, 'parent', $4, $5)
         ON CONFLICT (email) DO UPDATE SET
           password = EXCLUDED.password,
           role = 'parent',
           name = EXCLUDED.name,
           phone = EXCLUDED.phone
         RETURNING id`,
        [p.org_id, email, pass123, p.name, phone]
      );

      const userId = uRes.rows[0].id;
      await db.query('UPDATE parents SET user_id = $1, email = $2 WHERE id = $3', [userId, email, p.id]);
      console.log(`✓ Created user account for parent "${p.name}": email="${email}", phone="${phone}", user_id="${userId}"`);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

syncPushpa();
