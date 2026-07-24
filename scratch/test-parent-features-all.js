const db = require('../backend/config/db');

async function testParentFeatures() {
  try {
    const parentRes = await db.query("SELECT id, name, email, phone FROM parents LIMIT 1");
    const parent = parentRes.rows[0];

    console.log('[VERIFY] Parent found:', parent);

    const childrenRes = await db.query(
      `SELECT st.name, st.id FROM students st WHERE st.parent_id = $1`,
      [parent.id]
    );

    console.log('[VERIFY] Linked children:', childrenRes.rows);

    for (const c of childrenRes.rows) {
      const feeRes = await db.query("SELECT term, amount, status, receipt_no FROM transport_fees WHERE student_id = $1", [c.id]);
      console.log(`[VERIFY] Fees for ${c.name}:`, feeRes.rows);
    }

    process.exit(0);
  } catch (err) {
    console.error('[VERIFY ERROR]', err);
    process.exit(1);
  }
}

testParentFeatures();
