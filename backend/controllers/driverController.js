const db = require('../config/db');

const DriverController = {
  // --- DRIVER ENDPOINTS ---
  async getAllDrivers(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`d.org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (search) {
        conditions.push(`(d.name ILIKE $${paramIndex} OR d.license_number ILIKE $${paramIndex})`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await db.query(
        `SELECT d.*, v.name as assigned_vehicle_name 
         FROM drivers d 
         LEFT JOIN vehicles v ON d.assigned_vehicle_id = v.id 
         ${whereClause} 
         ORDER BY d.created_at DESC`, 
        params
      );
      
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async createDriver(req, res, next) {
    try {
      const { name, license_number, phone, experience, assigned_vehicle_id, medical_expiry } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      const result = await db.query(
        `INSERT INTO drivers (org_id, name, license_number, phone, experience, assigned_vehicle_id, medical_expiry)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [orgId, name, license_number, phone, experience, assigned_vehicle_id || null, medical_expiry || null]
      );
      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async updateDriver(req, res, next) {
    try {
      const { id } = req.params;
      const { name, license_number, phone, experience, assigned_vehicle_id, medical_expiry, status } = req.body;

      const checkRes = await db.query('SELECT * FROM drivers WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Driver not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const result = await db.query(
        `UPDATE drivers SET name = $1, license_number = $2, phone = $3, experience = $4, 
         assigned_vehicle_id = $5, medical_expiry = $6, status = $7, updated_at = NOW()
         WHERE id = $8 RETURNING *`,
        [name, license_number, phone, experience, assigned_vehicle_id || null, medical_expiry || null, status, id]
      );
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async deleteDriver(req, res, next) {
    try {
      const { id } = req.params;
      const checkRes = await db.query('SELECT * FROM drivers WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Driver not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      await db.query('DELETE FROM drivers WHERE id = $1', [id]);
      res.status(200).json({ success: true, message: 'Driver deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  // --- ATTENDANT ENDPOINTS ---
  async getAllAttendants(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`a.org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (search) {
        conditions.push(`a.name ILIKE $${paramIndex}`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await db.query(
        `SELECT a.*, v.name as assigned_vehicle_name 
         FROM bus_attendants a 
         LEFT JOIN vehicles v ON a.assigned_vehicle_id = v.id 
         ${whereClause} 
         ORDER BY a.created_at DESC`, 
        params
      );
      
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async createAttendant(req, res, next) {
    try {
      const { name, phone, assigned_vehicle_id } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      const result = await db.query(
        `INSERT INTO bus_attendants (org_id, name, phone, assigned_vehicle_id)
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [orgId, name, phone, assigned_vehicle_id || null]
      );
      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async updateAttendant(req, res, next) {
    try {
      const { id } = req.params;
      const { name, phone, assigned_vehicle_id, status } = req.body;

      const checkRes = await db.query('SELECT * FROM bus_attendants WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Attendant not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const result = await db.query(
        `UPDATE bus_attendants SET name = $1, phone = $2, assigned_vehicle_id = $3, status = $4, updated_at = NOW()
         WHERE id = $5 RETURNING *`,
        [name, phone, assigned_vehicle_id || null, status, id]
      );
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async deleteAttendant(req, res, next) {
    try {
      const { id } = req.params;
      const checkRes = await db.query('SELECT * FROM bus_attendants WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Attendant not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      await db.query('DELETE FROM bus_attendants WHERE id = $1', [id]);
      res.status(200).json({ success: true, message: 'Attendant deleted successfully' });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = DriverController;
