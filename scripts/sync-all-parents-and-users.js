const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function syncAllParentsAndUsers() {
  try {
    console.log('=== SYNCING ALL PARENTS AND USERS ===');
    const parents = await db.query('SELECT * FROM parents');
    console.log(`Found ${parents.rows.length} parent records.`);

    for (const p of parents.rows) {
      const cleanEmail = (p.email && p.email.trim()) ? p.email.toLowerCase().trim() : null;
      const userEmail = cleanEmail || `${p.phone.replace(/\D/g, '')}@parent.local`;
      const phone = p.phone;

      let userId = p.user_id;

      if (userId) {
        // Update user email/phone/name if needed
        await db.query(
          `UPDATE users SET email = $1, phone = $2, name = $3, role = 'parent', updated_at = NOW() WHERE id = $4`,
          [userEmail, phone, p.name, userId]
        );
        await db.query(`UPDATE parents SET email = $1 WHERE id = $2`, [userEmail, p.id]);
        console.log(`✓ Updated user & parent for "${p.name}" (email: ${userEmail}, phone: ${phone})`);
      } else {
        // Create user record
        const salt = await bcrypt.genSalt(10);
        const defaultHash = await bcrypt.hash('password123', salt);
        const uRes = await db.query(
          `INSERT INTO users (org_id, email, password, role, name, phone)
           VALUES ($1, $2, $3, 'parent', $4, $5)
           ON CONFLICT (email) DO UPDATE SET
             role = 'parent',
             name = EXCLUDED.name,
             phone = EXCLUDED.phone,
             updated_at = NOW()
           RETURNING id`,
          [p.org_id, userEmail, defaultHash, p.name, phone]
        );
        userId = uRes.rows[0].id;
        await db.query('UPDATE parents SET user_id = $1, email = $2 WHERE id = $3', [userId, userEmail, p.id]);
        console.log(`✓ Created & linked user for parent "${p.name}" (user_id: ${userId})`);
      }
    }

    console.log('\n=== PARENT USER SYNC COMPLETE ===');
    process.exit(0);
  } catch (err) {
    console.error('Error syncing parents:', err);
    process.exit(1);
  }
}

syncAllParentsAndUsers();
