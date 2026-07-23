// ============================================================
// DATABASE MIGRATIONS RUNNER
// Reads and executes outstanding migrations sequentially
// Run using: npm run db:migrate
// ============================================================

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'fueltracks1',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  connectionTimeoutMillis: 5000,
});

async function runMigrations() {
  console.log(`[DB-MIGRATE] Connecting to database: "${process.env.DB_NAME || 'fueltracks1'}"...`);

  let client;
  try {
    client = await pool.connect();
    console.log('[DB-MIGRATE] Connected successfully.');

    // 1. Proactively ensure 'metadata' column exists on 'vehicles' table
    console.log('[DB-MIGRATE] Ensuring vehicles.metadata column exists...');
    await client.query(`
      ALTER TABLE vehicles 
      ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
    `);
    console.log('[DB-MIGRATE] ✓ vehicles.metadata column verified/added.');

    console.log('[DB-MIGRATE] Ensuring users.username column exists...');
    await client.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS username VARCHAR(255) UNIQUE;
    `);
    console.log('[DB-MIGRATE] ✓ users.username column verified/added.');

    console.log('[DB-MIGRATE] Ensuring parents.user_id column exists...');
    await client.query(`
      ALTER TABLE parents 
      ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;
    `);
    console.log('[DB-MIGRATE] ✓ parents.user_id column verified/added.');

    console.log('[DB-MIGRATE] Ensuring students.parent_id column exists...');
    await client.query(`
      ALTER TABLE students 
      ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES parents(id) ON DELETE SET NULL;
    `);
    console.log('[DB-MIGRATE] ✓ students.parent_id column verified/added.');

    // List of migration files to execute in order
    const migrations = [
      { name: 'School Bus Migration', file: 'school_bus_migration.sql' },
      { name: 'Update Students Schema', file: 'update_students_schema.sql' },
      { name: 'Fix Routes and Stops Schema', file: 'fix_routes_schema.sql' },
      { name: 'Devices Migration', file: 'devices_migration.sql' },
      { name: 'Audit Logs Migration', file: 'audit_migration.sql' },
      { name: 'Organization Profiles Migration', file: 'profile_migration.sql' },
      { name: 'Geofences and Routes Migration', file: 'geofence_route_migration.sql' },
      { name: 'Raw Packets Enhancement Migration', file: 'raw_packets_enhancement_migration.sql' },
      { name: 'Raw Packets Maintenance Migration', file: 'raw_packets_maintenance_migration.sql' },
      { name: 'Settings Migration', file: 'settings_migration.sql' },
      { name: 'Forgot Password Migration', file: 'forgot_password_migration.sql' },
      { name: 'Reports Enhancement Migration', file: 'reports_enhancement_migration.sql' },
      { name: 'Parent Module Migration', file: 'parent_module_migration.sql' }
    ];

    for (const migration of migrations) {
      const filePath = path.join(__dirname, '..', 'database', migration.file);
      console.log(`[DB-MIGRATE] Reading ${migration.name} from: ${filePath}`);

      if (!fs.existsSync(filePath)) {
        throw new Error(`Migration file not found at ${filePath}`);
      }

      const sql = fs.readFileSync(filePath, 'utf8');
      console.log(`[DB-MIGRATE] Executing ${migration.file}...`);
      await client.query(sql);
      console.log(`[DB-MIGRATE] ✓ ${migration.name} applied successfully.`);
    }

    console.log('[DB-MIGRATE] Ensuring all parents have user login accounts...');
    const bcrypt = require('bcryptjs');
    const unlinkedParents = await client.query('SELECT * FROM parents WHERE user_id IS NULL');
    if (unlinkedParents.rows.length > 0) {
      const salt = await bcrypt.genSalt(10);
      const defaultHash = await bcrypt.hash('password123', salt);
      for (const p of unlinkedParents.rows) {
        const email = p.email && p.email.trim() ? p.email.toLowerCase().trim() : `${p.phone.replace(/\D/g, '')}@parent.local`;
        const uRes = await client.query(
          `INSERT INTO users (org_id, email, password, role, name, phone)
           VALUES ($1, $2, $3, 'parent', $4, $5)
           ON CONFLICT (email) DO UPDATE SET role = 'parent', name = EXCLUDED.name, phone = EXCLUDED.phone
           RETURNING id`,
          [p.org_id, email, defaultHash, p.name, p.phone]
        );
        await client.query('UPDATE parents SET user_id = $1, email = $2 WHERE id = $3', [uRes.rows[0].id, email, p.id]);
        console.log(`[DB-MIGRATE] ✓ Created user account for parent "${p.name}" (${email})`);
      }
    }

    console.log('============================================================');
    console.log('  ALL MIGRATIONS COMPLETED SUCCESSFULLY!');
    console.log('============================================================');

  } catch (err) {
    console.error('[DB-MIGRATE] Migrations failed:');
    console.error(err.message);
    process.exit(1);
  } finally {
    if (client) client.release();
    await pool.end();
  }
}

runMigrations();
