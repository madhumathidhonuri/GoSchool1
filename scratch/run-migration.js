const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const env = require('../backend/config/env');

const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASS,
});

async function migrate() {
  try {
    const migrationPath = path.join(__dirname, '..', 'database', 'school_bus_migration.sql');
    console.log(`Reading migration from: ${migrationPath}`);
    const sql = fs.readFileSync(migrationPath, 'utf8');

    console.log(`Connecting to database to apply migration: ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
    
    // Execute the SQL migration script
    await pool.query(sql);
    console.log('Migration executed successfully on the active database!');
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await pool.end();
  }
}

migrate();
