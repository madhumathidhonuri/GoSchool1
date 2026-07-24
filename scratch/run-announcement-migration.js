const fs = require('fs');
const path = require('path');
const db = require('../backend/config/db');

async function runMigration() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database/announcements_migration.sql'), 'utf8');
    await db.query(sql);
    console.log('[MIGRATION] school_announcements table created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[MIGRATION ERROR]', err);
    process.exit(1);
  }
}

runMigration();
