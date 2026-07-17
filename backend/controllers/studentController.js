const db = require('../config/db');
const AuditService = require('../services/auditService');

const StudentController = {
  // --- STUDENTS ---
  async getAllStudents(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`st.org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (search) {
        conditions.push(`(st.name ILIKE $${paramIndex} OR st.admission_number ILIKE $${paramIndex})`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await db.query(`
        SELECT st.*, 
               s.name as school_name,
               r.name as route_name,
               COALESCE(NULLIF(v.plate, ''), v.name) as vehicle_number,
               v.driver_name,
               v.driver_phone as driver_mobile,
               p.name as pickup_stop_name,
               p.morning_arrival_time as pickup_time,
               d.name as drop_stop_name,
               d.evening_arrival_time as drop_time
        FROM students st
        LEFT JOIN schools s ON st.school_id = s.id
        LEFT JOIN routes r ON st.assigned_route_id = r.id
        LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
        LEFT JOIN bus_stops p ON st.pickup_stop_id = p.id
        LEFT JOIN bus_stops d ON st.drop_stop_id = d.id
        ${whereClause} 
        ORDER BY st.created_at DESC
      `, params);

      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async getStudentById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await db.query(`
        SELECT st.*, 
               s.name as school_name,
               r.name as route_name,
               COALESCE(NULLIF(v.plate, ''), v.name) as vehicle_number,
               v.driver_name,
               v.driver_phone as driver_mobile,
               p.name as pickup_stop_name,
               p.morning_arrival_time as pickup_time,
               d.name as drop_stop_name,
               d.evening_arrival_time as drop_time
        FROM students st
        LEFT JOIN schools s ON st.school_id = s.id
        LEFT JOIN routes r ON st.assigned_route_id = r.id
        LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
        LEFT JOIN bus_stops p ON st.pickup_stop_id = p.id
        LEFT JOIN bus_stops d ON st.drop_stop_id = d.id
        WHERE st.id = $1
      `, [id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Student not found' });
      }

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async createStudent(req, res, next) {
    try {
      const { 
        name, admission_number, class: className, section, parent_name, parent_phone, 
        assigned_vehicle_id, assigned_route_id, pickup_stop_id, drop_stop_id, rfid_card, status,
        photo_url, middle_name, last_name, roll_number, date_of_birth, gender, blood_group, aadhaar_number,
        school_id, academic_year, house, shift, admission_date,
        father_name, mother_name, guardian_name, relationship, secondary_mobile, whatsapp_number, email, address_line, city, state, pin_code,
        transport_required, seat_number,
        emergency_contact_name, emergency_mobile, alternate_emergency_contact, medical_conditions, allergies, special_needs, doctor_name, doctor_contact,
        rfid_issue_date, attendance_enabled, parent_notification_enabled, documents
      } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      const result = await db.query(
        `INSERT INTO students (
          org_id, name, admission_number, class, section, parent_name, parent_phone, 
          assigned_vehicle_id, assigned_route_id, pickup_stop_id, drop_stop_id, rfid_card, status,
          photo_url, middle_name, last_name, roll_number, date_of_birth, gender, blood_group, aadhaar_number,
          school_id, academic_year, house, shift, admission_date,
          father_name, mother_name, guardian_name, relationship, secondary_mobile, whatsapp_number, email, address_line, city, state, pin_code,
          transport_required, seat_number,
          emergency_contact_name, emergency_mobile, alternate_emergency_contact, medical_conditions, allergies, special_needs, doctor_name, doctor_contact,
          rfid_issue_date, attendance_enabled, parent_notification_enabled, documents
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
          $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26,
          $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39,
          $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51
        ) RETURNING *`,
        [
          orgId, name, admission_number, className, section, parent_name, parent_phone, 
          assigned_vehicle_id || null, assigned_route_id || null, pickup_stop_id || null, drop_stop_id || null, rfid_card || null, status || 'Active',
          photo_url || null, middle_name || null, last_name || null, roll_number || null, date_of_birth || null, gender || null, blood_group || null, aadhaar_number || null,
          school_id || null, academic_year || null, house || null, shift || null, admission_date || null,
          father_name || null, mother_name || null, guardian_name || null, relationship || null, secondary_mobile || null, whatsapp_number || null, email || null, address_line || null, city || null, state || null, pin_code || null,
          transport_required || false, seat_number || null,
          emergency_contact_name || null, emergency_mobile || null, alternate_emergency_contact || null, medical_conditions || null, allergies || null, special_needs || null, doctor_name || null, doctor_contact || null,
          rfid_issue_date || null, attendance_enabled ?? true, parent_notification_enabled ?? true, documents ? JSON.stringify(documents) : '[]'
        ]
      );

      await AuditService.log({
        auditType: 'user', entityType: 'Student', entityId: result.rows[0].id, entityName: result.rows[0].name,
        action: 'CREATED', newData: result.rows[0],
        performedById: req.user?.id, orgId: req.user?.orgId,
        ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
      });

      // ─── AUTO-LINK PARENT ────────────────────────────────────────────────────
      // If parent_phone is provided, find existing parent or auto-create one
      // so the admin never has to duplicate data in the Parents Registry.
      const contactPhone = parent_phone || secondary_mobile || emergency_mobile;
      const contactName  = parent_name  || father_name || mother_name || guardian_name;
      if (contactPhone && contactName) {
        try {
          // Check if a parent with this phone already exists in the org
          let parentRow = (await db.query(
            'SELECT id FROM parents WHERE phone = $1 AND org_id = $2 LIMIT 1',
            [contactPhone, orgId]
          )).rows[0];

          if (!parentRow) {
            // Create the parent automatically from the student's contact info
            const pref = parent_notification_enabled ? 'Push' : 'None';
            parentRow = (await db.query(
              `INSERT INTO parents (org_id, name, phone, email, notification_preference)
               VALUES ($1, $2, $3, $4, $5) RETURNING id`,
              [orgId, contactName, contactPhone, email || null, pref]
            )).rows[0];
          }

          // Link the student to the parent
          await db.query('UPDATE students SET parent_id = $1 WHERE id = $2', [parentRow.id, result.rows[0].id]);
        } catch (pErr) {
          console.error('Auto-link parent error (non-fatal):', pErr.message);
        }
      }
      // ─────────────────────────────────────────────────────────────────────────

      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async updateStudent(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        name, admission_number, class: className, section, parent_name, parent_phone, 
        assigned_vehicle_id, assigned_route_id, pickup_stop_id, drop_stop_id, rfid_card, status,
        photo_url, middle_name, last_name, roll_number, date_of_birth, gender, blood_group, aadhaar_number,
        school_id, academic_year, house, shift, admission_date,
        father_name, mother_name, guardian_name, relationship, secondary_mobile, whatsapp_number, email, address_line, city, state, pin_code,
        transport_required, seat_number,
        emergency_contact_name, emergency_mobile, alternate_emergency_contact, medical_conditions, allergies, special_needs, doctor_name, doctor_contact,
        rfid_issue_date, attendance_enabled, parent_notification_enabled, documents
      } = req.body;

      const oldRes = await db.query('SELECT * FROM students WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;

      const result = await db.query(
        `UPDATE students SET 
          name = $1, admission_number = $2, class = $3, section = $4, parent_name = $5, parent_phone = $6, 
          assigned_vehicle_id = $7, assigned_route_id = $8, pickup_stop_id = $9, drop_stop_id = $10, rfid_card = $11, status = $12,
          photo_url = $13, middle_name = $14, last_name = $15, roll_number = $16, date_of_birth = $17, gender = $18, blood_group = $19, aadhaar_number = $20,
          school_id = $21, academic_year = $22, house = $23, shift = $24, admission_date = $25,
          father_name = $26, mother_name = $27, guardian_name = $28, relationship = $29, secondary_mobile = $30, whatsapp_number = $31, email = $32, address_line = $33, city = $34, state = $35, pin_code = $36,
          transport_required = $37, seat_number = $38,
          emergency_contact_name = $39, emergency_mobile = $40, alternate_emergency_contact = $41, medical_conditions = $42, allergies = $43, special_needs = $44, doctor_name = $45, doctor_contact = $46,
          rfid_issue_date = $47, attendance_enabled = $48, parent_notification_enabled = $49, documents = $50,
          updated_at = NOW()
         WHERE id = $51 RETURNING *`,
        [
          name, admission_number, className, section, parent_name, parent_phone, 
          assigned_vehicle_id || null, assigned_route_id || null, pickup_stop_id || null, drop_stop_id || null, rfid_card || null, status || 'Active',
          photo_url || null, middle_name || null, last_name || null, roll_number || null, date_of_birth || null, gender || null, blood_group || null, aadhaar_number || null,
          school_id || null, academic_year || null, house || null, shift || null, admission_date || null,
          father_name || null, mother_name || null, guardian_name || null, relationship || null, secondary_mobile || null, whatsapp_number || null, email || null, address_line || null, city || null, state || null, pin_code || null,
          transport_required || false, seat_number || null,
          emergency_contact_name || null, emergency_mobile || null, alternate_emergency_contact || null, medical_conditions || null, allergies || null, special_needs || null, doctor_name || null, doctor_contact || null,
          rfid_issue_date || null, attendance_enabled ?? true, parent_notification_enabled ?? true, documents ? JSON.stringify(documents) : '[]',
          id
        ]
      );

      if (result.rows.length > 0) {
        await AuditService.log({
          auditType: 'user', entityType: 'Student', entityId: id, entityName: result.rows[0].name,
          action: 'UPDATED', oldData, newData: result.rows[0],
          performedById: req.user?.id, orgId: req.user?.orgId,
          ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
        });

        // ─── AUTO-LINK PARENT ON UPDATE ────────────────────────────────────────
        const orgId2 = oldData?.org_id || req.user.orgId;
        const contactPhone2 = parent_phone || secondary_mobile || emergency_mobile;
        const contactName2  = parent_name  || father_name || mother_name || guardian_name;
        if (contactPhone2 && contactName2) {
          try {
            let parentRow2 = (await db.query(
              'SELECT id FROM parents WHERE phone = $1 AND org_id = $2 LIMIT 1',
              [contactPhone2, orgId2]
            )).rows[0];

            if (!parentRow2) {
              const pref2 = parent_notification_enabled ? 'Push' : 'None';
              parentRow2 = (await db.query(
                `INSERT INTO parents (org_id, name, phone, email, notification_preference)
                 VALUES ($1, $2, $3, $4, $5) RETURNING id`,
                [orgId2, contactName2, contactPhone2, email || null, pref2]
              )).rows[0];
            } else {
              // Update existing parent name/email in case they changed
              await db.query(
                'UPDATE parents SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
                [contactName2, email || null, parentRow2.id]
              );
            }

            await db.query('UPDATE students SET parent_id = $1 WHERE id = $2', [parentRow2.id, id]);
          } catch (pErr2) {
            console.error('Auto-link parent (update) error (non-fatal):', pErr2.message);
          }
        }
        // ───────────────────────────────────────────────────────────────────────
      }

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async deleteStudent(req, res, next) {
    try {
      const { id } = req.params;
      const oldRes = await db.query('SELECT * FROM students WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;

      await db.query('DELETE FROM students WHERE id = $1', [id]);

      if (oldData) {
        await AuditService.log({
          auditType: 'user', entityType: 'Student', entityId: id, entityName: oldData.name,
          action: 'DELETED', oldData,
          performedById: req.user?.id, orgId: req.user?.orgId,
          ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
        });
      }

      res.status(200).json({ success: true, message: 'Student deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  // --- PARENTS ---
  async getAllParents(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`p.org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (search) {
        conditions.push(`(p.name ILIKE $${paramIndex} OR p.phone ILIKE $${paramIndex})`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const query = `
        SELECT p.*, 
               string_agg(DISTINCT s.name, ', ') AS children_names, 
               string_agg(DISTINCT COALESCE(NULLIF(v.plate, ''), v.name), ', ') AS vehicle_names
        FROM parents p
        LEFT JOIN students s ON s.parent_id = p.id
        LEFT JOIN vehicles v ON s.assigned_vehicle_id = v.id
        ${whereClause}
        GROUP BY p.id
        ORDER BY p.created_at DESC
      `;
      const result = await db.query(query, params);

      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async createParent(req, res, next) {
    try {
      const { name, phone, email, notification_preference, student_ids } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      const result = await db.query(
        `INSERT INTO parents (org_id, name, phone, email, notification_preference)
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [orgId, name, phone, email, notification_preference || 'Push']
      );

      if (student_ids && Array.isArray(student_ids) && student_ids.length > 0) {
        await db.query(`UPDATE students SET parent_id = $1 WHERE id = ANY($2::uuid[])`, [result.rows[0].id, student_ids]);
      }

      await AuditService.log({
        auditType: 'user', entityType: 'Parent', entityId: result.rows[0].id, entityName: result.rows[0].name,
        action: 'CREATED', newData: result.rows[0],
        performedById: req.user?.id, orgId: req.user?.orgId,
        ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
      });

      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async updateParent(req, res, next) {
    try {
      const { id } = req.params;
      const { name, phone, email, notification_preference, student_ids } = req.body;

      const oldRes = await db.query('SELECT * FROM parents WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;

      const result = await db.query(
        `UPDATE parents SET name = $1, phone = $2, email = $3, notification_preference = $4, updated_at = NOW()
         WHERE id = $5 RETURNING *`,
        [name, phone, email, notification_preference, id]
      );

      if (student_ids && Array.isArray(student_ids)) {
        await db.query(`UPDATE students SET parent_id = NULL WHERE parent_id = $1`, [id]);
        if (student_ids.length > 0) {
          await db.query(`UPDATE students SET parent_id = $1 WHERE id = ANY($2::uuid[])`, [id, student_ids]);
        }
      }

      if (result.rows.length > 0) {
        await AuditService.log({
          auditType: 'user', entityType: 'Parent', entityId: id, entityName: result.rows[0].name,
          action: 'UPDATED', oldData, newData: result.rows[0],
          performedById: req.user?.id, orgId: req.user?.orgId,
          ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
        });
      }

      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async deleteParent(req, res, next) {
    try {
      const { id } = req.params;
      const oldRes = await db.query('SELECT * FROM parents WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;

      await db.query('DELETE FROM parents WHERE id = $1', [id]);

      if (oldData) {
        await AuditService.log({
          auditType: 'user', entityType: 'Parent', entityId: id, entityName: oldData.name,
          action: 'DELETED', oldData,
          performedById: req.user?.id, orgId: req.user?.orgId,
          ipAddress: AuditService.getIp(req), userAgent: AuditService.getUserAgent(req)
        });
      }

      res.status(200).json({ success: true, message: 'Parent deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  async getParentById(req, res, next) {
    try {
      const { id } = req.params;
      const result = await db.query('SELECT * FROM parents WHERE id = $1', [id]);
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Parent not found' });
      }
      
      const parent = result.rows[0];
      const studentsRes = await db.query('SELECT id FROM students WHERE parent_id = $1', [id]);
      parent.student_ids = studentsRes.rows.map(s => s.id);
      
      res.status(200).json({ success: true, data: parent });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = StudentController;
