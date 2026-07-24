const db = require('../backend/config/db');

async function testAnnouncements() {
  try {
    const orgRes = await db.query("SELECT id FROM organizations LIMIT 1");
    const orgId = orgRes.rows[0].id;

    const userRes = await db.query("SELECT id, name, role FROM users WHERE role IN ('principal', 'school_admin', 'superadmin') LIMIT 1");
    const user = userRes.rows[0];

    const result = await db.query(
      `INSERT INTO school_announcements (org_id, title, message, category, priority, posted_by_id, posted_by_name, posted_by_role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        orgId,
        'Independence Day Holiday Notice',
        'Dear Parents,\n\nPlease note that the school will remain closed on Friday, 15th August for Independence Day celebrations. Bus transportation will resume as usual on Monday.',
        'Holiday',
        'Important',
        user ? user.id : null,
        user ? user.name || 'Principal' : 'Principal',
        'Principal'
      ]
    );

    console.log('[TEST] Seeded Holiday Announcement:', result.rows[0]);
    process.exit(0);
  } catch (err) {
    console.error('[TEST ERROR]', err);
    process.exit(1);
  }
}

testAnnouncements();
