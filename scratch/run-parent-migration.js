const fs = require('fs');
const path = require('path');
const db = require('../backend/config/db');

async function runParentMigration() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database/parent_features_migration.sql'), 'utf8');
    await db.query(sql);
    console.log('[MIGRATION] stop_change_requests and transport_fees tables created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[MIGRATION ERROR]', err);
    process.exit(1);
  }
}

runParentMigration();
