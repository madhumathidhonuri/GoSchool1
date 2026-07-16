const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'fueltracks',
  password: 'password',
  port: 5432,
});

async function updateRoles() {
  await client.connect();
  const res = await client.query(`UPDATE users SET role = 'principal' WHERE role = 'customer'`);
  console.log(`Updated ${res.rowCount} users from customer to principal.`);
  await client.end();
}

updateRoles().catch(console.error);
