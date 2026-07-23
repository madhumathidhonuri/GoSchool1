const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function checkAllParents() {
  try {
    console.log('=== ALL PARENT RECORDS IN PARENTS TABLE ===');
    const parents = await db.query('SELECT id, org_id, name, phone, email, user_id FROM parents');
    console.log(parents.rows);

    console.log('\n=== ALL PARENT USERS IN USERS TABLE ===');
    const users = await db.query("SELECT id, email, username, phone, role, password, is_active FROM users WHERE role = 'parent'");
    console.log(users.rows.map(u => ({ id: u.id, email: u.email, username: u.username, phone: u.phone, is_active: u.is_active })));

    console.log('\n=== TESTING PASSWORDS FOR PARENT USERS ===');
    for (const u of users.rows) {
      const matchPass123 = await bcrypt.compare('password123', u.password);
      const matchParent123 = await bcrypt.compare('parent123', u.password);
      console.log(`User: email="${u.email}", phone="${u.phone}":`);
      console.log(`  'password123' match: ${matchPass123}`);
      console.log(`  'parent123' match:   ${matchParent123}`);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkAllParents();
