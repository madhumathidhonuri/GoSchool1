const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function migrate() {
  const sql = `
    ALTER TABLE routes ALTER COLUMN coordinates SET DEFAULT '[]'::jsonb;
    ALTER TABLE routes ALTER COLUMN coordinates DROP NOT NULL;
  `;
  try {
    await pool.query(sql);
    console.log('Migration successful: coordinates made optional');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
