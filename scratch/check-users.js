const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function checkUsers() {
  try {
    console.log('--- ALL USERS IN DB ---');
    const result = await db.query('SELECT id, email, username, role, name, phone, password, is_active FROM users ORDER BY created_at DESC');
    console.log(`Total users found: ${result.rows.length}\n`);

    for (const user of result.rows) {
      console.log(`User: ${user.name || 'N/A'}`);
      console.log(`  Email:    ${user.email}`);
      console.log(`  Username: ${user.username || 'null'}`);
      console.log(`  Role:     ${user.role}`);
      console.log(`  Phone:    ${user.phone || 'null'}`);
      console.log(`  Active:   ${user.is_active}`);
      
      // Test default password 'password123' and 'parent123'
      const match123 = await bcrypt.compare('password123', user.password);
      const matchParent = await bcrypt.compare('parent123', user.password);
      console.log(`  password123 match: ${match123}`);
      console.log(`  parent123 match:   ${matchParent}`);
      console.log('--------------------------------------------------');
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkUsers();
