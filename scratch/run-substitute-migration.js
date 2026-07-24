const fs = require('fs');
const path = require('path');
const db = require('../backend/config/db');

async function runSubMigration() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../database/substitute_bus_migration.sql'), 'utf8');
    await db.query(sql);
    console.log('[MIGRATION] Added substitute bus columns to vehicles table successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[MIGRATION ERROR]', err);
    process.exit(1);
  }
}

runSubMigration();
