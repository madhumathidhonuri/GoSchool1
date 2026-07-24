const db = require('../backend/config/db');

async function seedData() {
  try {
    const studentsRes = await db.query("SELECT id, org_id, name FROM students");
    const students = studentsRes.rows;

    for (const st of students) {
      // Check if transport fees already exist
      const checkFee = await db.query("SELECT id FROM transport_fees WHERE student_id = $1", [st.id]);
      if (checkFee.rows.length === 0) {
        // Insert Term 1 Fee (Paid)
        await db.query(
          `INSERT INTO transport_fees (org_id, student_id, term, amount, due_date, status, paid_at, receipt_no)
           VALUES ($1, $2, 'Term 1 (2026-27)', 12500.00, '2026-06-15', 'Paid', '2026-06-10 10:30:00', $3)`,
          [st.org_id, st.id, `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`]
        );

        // Insert Term 2 Fee (Due in future)
        await db.query(
          `INSERT INTO transport_fees (org_id, student_id, term, amount, due_date, status, receipt_no)
           VALUES ($1, $2, 'Term 2 (2026-27)', 12500.00, '2026-11-01', 'Due', NULL)`,
          [st.org_id, st.id]
        );
        console.log(`[SEED] Seeded transport fees for student ${st.name}`);
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  }
}

seedData();
