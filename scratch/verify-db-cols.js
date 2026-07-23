const db = require('../backend/config/db');

async function verify() {
  try {
    const studentCols = await db.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'students'");
    console.log('--- STUDENTS TABLE COLUMNS ---');
    console.log(studentCols.rows.map(c => c.column_name));

    const parentCols = await db.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'parents'");
    console.log('\n--- PARENTS TABLE COLUMNS ---');
    console.log(parentCols.rows.map(c => c.column_name));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

verify();
