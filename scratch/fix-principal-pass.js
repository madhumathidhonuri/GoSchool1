const db = require('../backend/config/db');
const bcrypt = require('bcryptjs');

async function resetPrincipalPassword() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('password123', salt);

    const result = await db.query(
      `UPDATE users SET password = $1 WHERE email = 'ashalatha@gmail.com' RETURNING email, role, name`,
      [hash]
    );

    console.log('Successfully updated password for principal:', result.rows[0]);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

resetPrincipalPassword();
