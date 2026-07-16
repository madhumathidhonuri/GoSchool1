const { Pool } = require('pg');
const fs = require('fs');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function migrate() {
  const sql = fs.readFileSync('C:\\Users\\user\\.gemini\\antigravity-ide\\brain\\35688db9-d869-44ab-9589-f44854a12f28\\scratch\\migrate.sql', 'utf8');
  try {
    await pool.query(sql);
    console.log('Migration successful');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
