const db = require('../backend/config/db');
const axios = require('axios');

async function testParentCreationAndLogin() {
  console.log('Testing parent account creation and login integration...');
  try {
    // 1. Check parent users in database
    const parents = await db.query('SELECT p.id, p.name, p.phone, p.email, p.user_id, u.role FROM parents p LEFT JOIN users u ON p.user_id = u.id');
    console.log('Current parents in database:', parents.rows);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testParentCreationAndLogin();
