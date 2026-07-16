const db = require('./config/db');
async function clean() {
  try {
    await db.query("DELETE FROM vehicles WHERE name = 'Test Bus' OR name = 'Test UI Bus' OR name = 'Test 2'");
    console.log('Deleted dummy bus');
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
clean();
