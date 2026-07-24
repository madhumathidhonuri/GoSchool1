const db = require('../config/db');
const bcrypt = require('bcryptjs');

const SchoolController = {
  // GET /api/schools
  async getAllSchools(req, res, next) {
    try {
      const { search, page = 1, limit = 50 } = req.query;
      const offset = (parseInt(page) - 1) * parseInt(limit);
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      // Multi-tenant scope
      if (req.user.role !== 'superadmin') {
        conditions.push(`(org_id = $${paramIndex} OR org_id IN (SELECT id FROM organizations WHERE parent_id = $${paramIndex}))`);
        params.push(req.user.orgId);
        paramIndex++;
      }

      if (search) {
        conditions.push(`(name ILIKE $${paramIndex} OR code ILIKE $${paramIndex} OR city ILIKE $${paramIndex})`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      const countResult = await db.query(`SELECT COUNT(*) FROM schools ${whereClause}`, params);
      const total = parseInt(countResult.rows[0].count);

      const dataResult = await db.query(
        `SELECT * FROM schools ${whereClause} ORDER BY created_at DESC LIMIT $${paramIndex++} OFFSET $${paramIndex++}`,
        [...params, parseInt(limit), offset]
      );

      res.status(200).json({
        success: true,
        data: dataResult.rows,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/schools/:id
  async getSchoolById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await db.query('SELECT * FROM schools WHERE id = $1', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'School not found', code: 'NOT_FOUND' });
      }
      const school = result.rows[0];

      if (req.user.role !== 'superadmin' && school.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied', code: 'FORBIDDEN' });
      }

      res.status(200).json({ success: true, data: school });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/schools
  async createSchool(req, res, next) {
    let client;
    try {
      const { 
        name, code, principal, transport_manager, email, phone, address, city, state, pincode, logo_url,
        adminName, adminEmail, adminMobile, adminUsername, adminPassword
      } = req.body;

      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      client = await db.pool.connect();

      // 1. Check for conflicting admin email
      if (adminEmail) {
        const existingUser = await client.query('SELECT id FROM users WHERE email = $1', [adminEmail.toLowerCase().trim()]);
        if (existingUser.rows.length > 0) {
          return res.status(409).json({
            success: false,
            error: `User with email '${adminEmail}' already exists. Please use a different admin email.`,
            code: 'EMAIL_ALREADY_EXISTS'
          });
        }
      }

      // 2. Check for conflicting school code or name
      if (code || name) {
        const existingSchool = await client.query('SELECT id FROM schools WHERE code = $1 OR name = $2', [code, name]);
        if (existingSchool.rows.length > 0) {
          return res.status(409).json({
            success: false,
            error: `School with this Code or Name already exists. Please use unique values.`,
            code: 'SCHOOL_ALREADY_EXISTS'
          });
        }
      }

      await client.query('BEGIN');

      // 3. Create School
      const schoolResult = await client.query(
        `INSERT INTO schools (org_id, name, code, principal, transport_manager, email, phone, address, city, state, pincode, logo_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING *`,
        [orgId, name, code, principal, transport_manager, email, phone, address, city, state, pincode, logo_url]
      );
      const newSchool = schoolResult.rows[0];

      // 4. Create User record linked to this org
      if (adminEmail && adminPassword) {
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        await client.query(
          `INSERT INTO users (org_id, email, password, role, name, phone, is_active)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [orgId, adminEmail.toLowerCase().trim(), hashedPassword, 'school_admin', adminName, adminMobile, true]
        );
      }

      await client.query('COMMIT');
      res.status(201).json({ success: true, data: newSchool });
    } catch (err) {
      if (client) await client.query('ROLLBACK');
      next(err);
    } finally {
      if (client) client.release();
    }
  },

  // PUT /api/schools/:id
  async updateSchool(req, res, next) {
    try {
      const { id } = req.params;
      const { name, code, principal, transport_manager, email, phone, address, city, state, pincode, logo_url, is_active } = req.body;

      const checkResult = await db.query('SELECT * FROM schools WHERE id = $1', [id]);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'School not found', code: 'NOT_FOUND' });
      }
      const school = checkResult.rows[0];
      if (req.user.role !== 'superadmin' && school.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied', code: 'FORBIDDEN' });
      }

      const result = await db.query(
        `UPDATE schools SET name = $1, code = $2, principal = $3, transport_manager = $4, email = $5, phone = $6, 
         address = $7, city = $8, state = $9, pincode = $10, logo_url = $11, is_active = $12, updated_at = NOW()
         WHERE id = $13 RETURNING *`,
        [name, code, principal, transport_manager, email, phone, address, city, state, pincode, logo_url, is_active, id]
      );

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/schools/:id
  async deleteSchool(req, res, next) {
    try {
      const { id } = req.params;

      const checkResult = await db.query('SELECT * FROM schools WHERE id = $1', [id]);
      if (checkResult.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'School not found', code: 'NOT_FOUND' });
      }
      const school = checkResult.rows[0];
      if (req.user.role !== 'superadmin' && school.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied', code: 'FORBIDDEN' });
      }

      await db.query('DELETE FROM schools WHERE id = $1', [id]);
      res.status(200).json({ success: true, message: 'School deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/schools/summary
  async getDashboardSummary(req, res, next) {
    try {
      const isSuper = req.user.role === 'superadmin';
      const orgId = req.user.orgId;
      const params = isSuper ? [] : [orgId];
      const whereClause = isSuper ? '' : 'WHERE org_id = $1';
      const joinWhereClause = isSuper ? '' : 'WHERE v.org_id = $1';
      const alertWhereClause = isSuper ? "WHERE a.device_time >= CURRENT_DATE" : "WHERE v.org_id = $1 AND a.device_time >= CURRENT_DATE";

      // Execute counts concurrently
      const [
        schoolsCount,
        studentsCount,
        parentsCount,
        driversCount,
        busesCount,
        routesCount,
        onlineBuses,
        offlineBuses,
        todayAlerts,
        routeAdherenceRows
      ] = await Promise.all([
        db.query(`SELECT COUNT(*) FROM schools ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM students ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM parents ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM drivers ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM vehicles ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM routes ${whereClause}`, params),
        db.query(`SELECT COUNT(*) FROM vehicle_latest_state vls JOIN vehicles v ON vls.vehicle_id = v.id ${joinWhereClause} ${isSuper ? 'WHERE' : 'AND'} vls.is_online = true`, params),
        db.query(`SELECT COUNT(*) FROM vehicle_latest_state vls JOIN vehicles v ON vls.vehicle_id = v.id ${joinWhereClause} ${isSuper ? 'WHERE' : 'AND'} vls.is_online = false`, params),
        db.query(`SELECT COUNT(*) FROM alerts a JOIN vehicles v ON a.vehicle_id = v.id ${alertWhereClause}`, params),
        db.query(`SELECT name FROM routes ${whereClause} ORDER BY updated_at DESC LIMIT 5`, params)
      ]);

      res.status(200).json({
        success: true,
        data: {
          schools: parseInt(schoolsCount.rows[0].count) || 0,
          students: parseInt(studentsCount.rows[0].count) || 0,
          parents: parseInt(parentsCount.rows[0].count) || 0,
          drivers: parseInt(driversCount.rows[0].count) || 0,
          buses: parseInt(busesCount.rows[0].count) || 0,
          routes: parseInt(routesCount.rows[0].count) || 0,
          onlineBuses: parseInt(onlineBuses.rows[0].count) || 0,
          offlineBuses: parseInt(offlineBuses.rows[0].count) || 0,
          todayAlerts: parseInt(todayAlerts.rows[0].count) || 0,
          trips: 0,
          routeAdherence: routeAdherenceRows.rows.map(r => ({
            routeName: r.name,
            adherence: 95,
            status: 'success'
          }))
        }
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = SchoolController;
