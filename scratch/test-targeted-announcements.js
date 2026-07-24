const db = require('../backend/config/db');

async function testTargetedAnnouncements() {
  try {
    const orgRes = await db.query("SELECT id FROM organizations LIMIT 1");
    const orgId = orgRes.rows[0].id;

    // Seed Primary Kids Announcement
    const primaryAnn = await db.query(
      `INSERT INTO school_announcements (org_id, title, message, category, priority, target_audience, posted_by_name, posted_by_role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        orgId,
        'Holiday Notice - Primary Kids (Nursery to Class 5)',
        'Dear Parents,\n\nPrimary Section (Nursery to Class 5) will remain closed tomorrow for Staff Evaluation. Secondary classes will function as usual.',
        'Holiday',
        'Important',
        'Primary',
        'Ashalatha',
        'Principal'
      ]
    );

    console.log('[TEST] Created Primary Kids Announcement:', primaryAnn.rows[0].title);
    process.exit(0);
  } catch (err) {
    console.error('[TEST ERROR]', err);
    process.exit(1);
  }
}

testTargetedAnnouncements();
