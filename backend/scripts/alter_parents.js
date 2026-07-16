const { query, pool } = require('../config/db');

async function dropConstraint() {
  try {
    console.log("Dropping check constraint on parents table...");
    await query(`ALTER TABLE parents DROP CONSTRAINT IF EXISTS parents_notification_preference_check;`);
    console.log("Successfully dropped constraint parents_notification_preference_check");
    process.exit(0);
  } catch (err) {
    console.error("Error dropping constraint:", err);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

dropConstraint();
