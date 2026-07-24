const fs = require('fs');
const path = require('path');
const db = require('../backend/config/db');

async function runMigration() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database/target_announcements_migration.sql'), 'utf8');
    await db.query(sql);
    console.log('[MIGRATION] Added target_audience and target_class columns to school_announcements table!');
    process.exit(0);
  } catch (err) {
    console.error('[MIGRATION ERROR]', err);
    process.exit(1);
  }
}

runMigration();
