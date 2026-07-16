const db = require('../config/db');

async function setupAuditLogs() {
  const client = await db.pool.connect();
  try {
    console.log('Starting DB migration for Audit Logs...');
    await client.query('BEGIN');

    // Create audit_logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        role VARCHAR(50),
        ip_address VARCHAR(45),
        action_type VARCHAR(50) NOT NULL, -- 'LOGIN', 'CREATE', 'UPDATE', 'DELETE'
        entity VARCHAR(100), -- e.g., 'User', 'Vehicle', 'Auth'
        entity_id VARCHAR(100),
        changes JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create archived_audit_logs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS archived_audit_logs (
        id SERIAL PRIMARY KEY,
        original_id INT,
        user_id UUID REFERENCES users(id) ON DELETE SET NULL,
        role VARCHAR(50),
        ip_address VARCHAR(45),
        action_type VARCHAR(50),
        entity VARCHAR(100),
        entity_id VARCHAR(100),
        changes JSONB,
        created_at TIMESTAMP,
        archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Drop renewal tables
    console.log('Dropping renewal tables...');
    await client.query('DROP TABLE IF EXISTS renewal_transactions CASCADE');
    await client.query('DROP TABLE IF EXISTS renewal_plans CASCADE');
    await client.query('DROP TABLE IF EXISTS renewal_settings CASCADE');

    await client.query('COMMIT');
    console.log('Audit logs migration completed successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error in audit logs migration:', err);
  } finally {
    client.release();
    db.pool.end();
  }
}

setupAuditLogs();
