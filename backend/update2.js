const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const client = new Client({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'fueltracks',
  password: process.env.DB_PASS || 'postgres',
  port: parseInt(process.env.DB_PORT) || 5432,
});
async function updateRoles() {
  await client.connect();
  const res = await client.query(`UPDATE users SET role = 'principal' WHERE role = 'customer'`);
  console.log(`Updated ${res.rowCount} users from customer to principal.`);
  await client.end();
}
updateRoles().catch(console.error);
