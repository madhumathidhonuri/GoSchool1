// ============================================================
// ANNOUNCEMENT CONTROLLER
// Handles creation, targeted listing, and deletion of principal announcements & holiday notices
// ============================================================

const db = require('../config/db');
const AuditService = require('../services/auditService');

// Helper to determine if a class string is Primary (Nursery, LKG, UKG, Class 1-5)
function isPrimaryClass(className) {
  if (!className) return false;
  const str = String(className).toLowerCase();
  if (str.includes('nursery') || str.includes('lkg') || str.includes('ukg') || str.includes('kg') || str.includes('play')) return true;
  const match = str.match(/\d+/);
  if (match) {
    const num = parseInt(match[0]);
    return num >= 1 && num <= 5;
  }
  return false;
}

// Helper to determine if a class string is Secondary (Class 6-10)
function isSecondaryClass(className) {
  if (!className) return false;
  const str = String(className).toLowerCase();
  const match = str.match(/\d+/);
  if (match) {
    const num = parseInt(match[0]);
    return num >= 6 && num <= 10;
  }
  return false;
}

// Helper to determine if a class string is Higher Secondary (Class 11-12)
function isHigherSecondaryClass(className) {
  if (!className) return false;
  const str = String(className).toLowerCase();
  const match = str.match(/\d+/);
  if (match) {
    const num = parseInt(match[0]);
    return num >= 11 && num <= 12;
  }
  return false;
}

const AnnouncementController = {
  /**
   * Get announcements filtered by organization, category, and target audience
   */
  async getAnnouncements(req, res, next) {
    try {
      const { category, search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (category && category !== 'All') {
        conditions.push(`category = $${paramIndex++}`);
        params.push(category);
      }

      if (search) {
        conditions.push(`(title ILIKE $${paramIndex} OR message ILIKE $${paramIndex})`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      // If user is a parent, filter by target_audience matching their children's grade levels
      if (req.user.role === 'parent') {
        const userId = req.user.userId;
        const userRes = await db.query(`SELECT email, phone FROM users WHERE id = $1`, [userId]);
        const userObj = userRes.rows[0] || {};

        const parentRes = await db.query(
          `SELECT id, phone, email FROM parents WHERE user_id = $1 OR (email = $2 AND $2 IS NOT NULL AND $2 != '') OR (phone = $3 AND $3 IS NOT NULL AND $3 != '')`,
          [userId, userObj.email, userObj.phone]
        );
        const parent = parentRes.rows[0] || { id: null, phone: userObj.phone, email: userObj.email };

        const childrenRes = await db.query(
          `SELECT class, section FROM students WHERE parent_id = $1 OR parent_phone = $2 OR email = $3`,
          [parent.id, parent.phone, parent.email]
        );
        const children = childrenRes.rows || [];

        let hasPrimary = false;
        let hasSecondary = false;
        let hasHigherSecondary = false;
        const targetClasses = [];

        children.forEach(c => {
          if (isPrimaryClass(c.class)) hasPrimary = true;
          if (isSecondaryClass(c.class)) hasSecondary = true;
          if (isHigherSecondaryClass(c.class)) hasHigherSecondary = true;
          if (c.class) targetClasses.push(c.class.toLowerCase());
        });

        const audienceConds = [`(target_audience IS NULL OR target_audience = 'All')`];
        if (hasPrimary) audienceConds.push(`target_audience = 'Primary'`);
        if (hasSecondary) audienceConds.push(`target_audience = 'Secondary'`);
        if (hasHigherSecondary) audienceConds.push(`target_audience = 'Higher Secondary'`);
        if (targetClasses.length > 0) {
          audienceConds.push(`(target_audience = 'Specific Class' AND LOWER(target_class) = ANY($${paramIndex++}::text[]))`);
          params.push(targetClasses);
        }

        conditions.push(`(${audienceConds.join(' OR ')})`);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await db.query(
        `SELECT * FROM school_announcements 
         ${whereClause} 
         ORDER BY created_at DESC LIMIT 50`,
        params
      );

      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Create a new announcement / holiday notice targeted to specific student groups
   */
  async createAnnouncement(req, res, next) {
    try {
      const { title, message, category, priority, target_audience, target_class } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      if (!title || !message) {
        return res.status(400).json({
          success: false,
          error: 'Title and message content are required.',
          code: 'VALIDATION_ERROR'
        });
      }

      // Fetch user name and role for display
      const userRes = await db.query('SELECT name, role FROM users WHERE id = $1', [req.user.userId]);
      const userObj = userRes.rows[0] || {};
      const postedByName = userObj.name || (req.user.role === 'principal' ? 'Principal' : 'School Admin');
      const postedByRole = req.user.role === 'principal' ? 'Principal' : 'School Admin';

      const result = await db.query(
        `INSERT INTO school_announcements (
          org_id, title, message, category, priority, 
          target_audience, target_class, posted_by_id, posted_by_name, posted_by_role
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          orgId,
          title.trim(),
          message.trim(),
          category || 'Holiday',
          priority || 'Normal',
          target_audience || 'All',
          target_class ? target_class.trim() : null,
          req.user.userId,
          postedByName,
          postedByRole
        ]
      );

      const newAnnouncement = result.rows[0];

      // Audit Log
      try {
        await AuditService.log({
          auditType: 'announcement',
          entityType: 'Announcement',
          entityId: newAnnouncement.id,
          entityName: newAnnouncement.title,
          action: 'CREATED',
          newData: newAnnouncement,
          performedById: req.user.userId,
          orgId: orgId,
          ipAddress: AuditService.getIp(req),
          userAgent: AuditService.getUserAgent(req)
        });
      } catch (aErr) {}

      // Socket Broadcast to connected clients (e.g. Parent Portal)
      try {
        const io = req.app.get('io');
        if (io) {
          io.emit('announcement:new', newAnnouncement);
        }
      } catch (sErr) {}

      res.status(201).json({
        success: true,
        data: newAnnouncement,
        message: 'Announcement published successfully.'
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Delete an announcement
   */
  async deleteAnnouncement(req, res, next) {
    try {
      const { id } = req.params;

      const checkRes = await db.query('SELECT * FROM school_announcements WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Announcement not found.' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied.' });
      }

      await db.query('DELETE FROM school_announcements WHERE id = $1', [id]);

      res.status(200).json({ success: true, message: 'Announcement deleted successfully.' });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = AnnouncementController;
