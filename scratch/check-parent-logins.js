const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function checkParentLogins() {
  try {
    console.log('--- ALL PARENTS ---');
    const parents = await db.query('SELECT * FROM parents');
    console.log(parents.rows);

    console.log('\n--- ALL USERS ---');
    const users = await db.query("SELECT id, email, username, phone, role, is_active FROM users WHERE role = 'parent' OR role = 'customer'");
    console.log(users.rows);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkParentLogins();
