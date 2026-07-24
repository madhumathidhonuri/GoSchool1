const db = require('../backend/config/db');

async function addParentProfileCols() {
  try {
    await db.query(`
      ALTER TABLE parents 
        ADD COLUMN IF NOT EXISTS alternate_phone VARCHAR(20),
        ADD COLUMN IF NOT EXISTS address TEXT,
        ADD COLUMN IF NOT EXISTS emergency_contact_name VARCHAR(100),
        ADD COLUMN IF NOT EXISTS emergency_contact_phone VARCHAR(20),
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW()
    `);
    console.log('[MIGRATION] Added parent profile columns');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
addParentProfileCols();
