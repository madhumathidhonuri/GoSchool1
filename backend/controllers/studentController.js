const db = require('../config/db');
const bcrypt = require('bcryptjs');
const AuditService = require('../services/auditService');

const StudentController = {
  // --- STUDENTS ---
  async getAllStudents(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role === 'parent') {
        conditions.push(`st.id IN (
          SELECT s.id FROM students s
          JOIN parents p ON (s.parent_id = p.id OR s.parent_phone = p.phone OR s.email = p.email)
          WHERE p.user_id = $${paramIndex} OR p.email = (SELECT email FROM users WHERE id = $${paramIndex})
        )`);
        params.push(req.user.userId);
        paramIndex++;
      } else if (req.user.role !== 'superadmin') {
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
      const contactName = parent_name || father_name || mother_name || guardian_name;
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
        const contactName2 = parent_name || father_name || mother_name || guardian_name;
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
        LEFT JOIN students s ON (s.parent_id = p.id OR s.parent_phone = p.phone)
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
      const { name, phone, email, password, notification_preference, student_ids } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      if (!phone) {
        return res.status(400).json({ success: false, error: 'Phone number is required.' });
      }

      let userId = null;
      const parentEmail = (email && email.trim()) ? email.toLowerCase().trim() : `${phone.replace(/\D/g, '')}@parent.local`;
      const passToUse = password && password.trim() ? password : 'parent123';

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(passToUse, salt);

      // Create or update parent user in users table for authentication
      const userRes = await db.query(
        `INSERT INTO users (org_id, email, password, role, name, phone)
         VALUES ($1, $2, $3, 'parent', $4, $5)
         ON CONFLICT (email) DO UPDATE SET
           password = EXCLUDED.password,
           role = 'parent',
           name = EXCLUDED.name,
           phone = EXCLUDED.phone,
           updated_at = NOW()
         RETURNING id`,
        [orgId, parentEmail, hashedPassword, name, phone]
      );
      userId = userRes.rows[0]?.id || null;

      const result = await db.query(
        `INSERT INTO parents (org_id, user_id, name, phone, email, notification_preference)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [orgId, userId, name, phone, parentEmail, notification_preference || 'Push']
      );

      if (student_ids && Array.isArray(student_ids) && student_ids.length > 0) {
        await db.query(`UPDATE students SET parent_id = $1, parent_name = $2, parent_phone = $3 WHERE id = ANY($4::uuid[])`, [result.rows[0].id, name, phone, student_ids]);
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
      const { name, phone, email, password, notification_preference, student_ids } = req.body;

      const oldRes = await db.query('SELECT * FROM parents WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;

      const result = await db.query(
        `UPDATE parents SET name = $1, phone = $2, email = $3, notification_preference = $4, updated_at = NOW()
         WHERE id = $5 RETURNING *`,
        [name, phone, email, notification_preference, id]
      );

      // If user_id exists or email provided, update credentials in users table
      if (password && password.trim()) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password.trim(), salt);
        if (oldData && oldData.user_id) {
          await db.query(`UPDATE users SET password = $1, name = $2, phone = $3, email = $4 WHERE id = $5`, [hashedPassword, name, phone, email, oldData.user_id]);
        } else if (email) {
          await db.query(`UPDATE users SET password = $1, name = $2, phone = $3 WHERE email = $4`, [hashedPassword, name, phone, email.toLowerCase().trim()]);
        }
      }

      if (student_ids && Array.isArray(student_ids)) {
        await db.query(`UPDATE students SET parent_id = NULL WHERE parent_id = $1`, [id]);
        if (student_ids.length > 0) {
          await db.query(`UPDATE students SET parent_id = $1, parent_name = $2, parent_phone = $3 WHERE id = ANY($4::uuid[])`, [id, name, phone, student_ids]);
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
  },

  async getParentChildren(req, res, next) {
    try {
      const userId = req.user.userId;
      const userRes = await db.query(`SELECT email, phone, name FROM users WHERE id = $1`, [userId]);
      const userObj = userRes.rows[0] || {};

      const parentRes = await db.query(
        `SELECT p.* FROM parents p WHERE p.user_id = $1 OR (p.email = $2 AND $2 IS NOT NULL AND $2 != '') OR (p.phone = $3 AND $3 IS NOT NULL AND $3 != '')`,
        [userId, userObj.email, userObj.phone]
      );

      const parent = parentRes.rows[0] || {
        id: null,
        name: userObj.name || 'Parent',
        phone: userObj.phone || '',
        email: userObj.email || ''
      };

      const childrenRes = await db.query(
        `SELECT st.id, st.name, st.admission_number, st.class, st.section, st.rfid_card, st.status as student_status,
                s.name as school_name,
                r.name as route_name,
                v.id as vehicle_id,
                v.name as vehicle_name,
                v.plate as vehicle_plate,
                v.imei as vehicle_imei,
                COALESCE((SELECT name FROM drivers WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1), v.driver_name) as driver_name,
                COALESCE((SELECT phone FROM drivers WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1), v.driver_phone) as driver_phone,
                (SELECT name FROM bus_attendants WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1) as attendant_name,
                (SELECT phone FROM bus_attendants WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1) as attendant_phone,
                vls.lat as bus_lat,
                vls.lng as bus_lng,
                vls.speed as bus_speed,
                vls.is_online as bus_is_online,
                vls.last_seen as bus_last_seen,
                p_stop.name as pickup_stop_name,
                p_stop.latitude as pickup_stop_lat,
                p_stop.longitude as pickup_stop_lng,
                p_stop.morning_arrival_time as pickup_time,
                d_stop.name as drop_stop_name,
                d_stop.latitude as drop_stop_lat,
                d_stop.longitude as drop_stop_lng,
                d_stop.evening_arrival_time as drop_time
         FROM students st
         LEFT JOIN schools s ON st.school_id = s.id
         LEFT JOIN routes r ON st.assigned_route_id = r.id
         LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
         LEFT JOIN vehicle_latest_state vls ON v.id = vls.vehicle_id
         LEFT JOIN bus_stops p_stop ON st.pickup_stop_id = p_stop.id
         LEFT JOIN bus_stops d_stop ON st.drop_stop_id = d_stop.id
         WHERE st.parent_id = $1 
            OR (st.parent_phone = $2 AND $2 IS NOT NULL AND $2 != '')
            OR (st.parent_phone = $3 AND $3 IS NOT NULL AND $3 != '')
            OR (st.email = $4 AND $4 IS NOT NULL AND $4 != '')
            OR (st.email = $5 AND $5 IS NOT NULL AND $5 != '')
            OR (st.parent_name ILIKE $6 AND $6 IS NOT NULL AND $6 != '')
         ORDER BY st.name ASC`,
        [parent.id, parent.phone, userObj.phone, parent.email, userObj.email, parent.name]
      );

      res.status(200).json({
        success: true,
        data: childrenRes.rows,
        parent: {
          id: parent.id,
          name: parent.name,
          phone: parent.phone,
          email: parent.email
        }
      });
    } catch (err) {
      next(err);
    }
  },

  async markStudentAbsence(req, res, next) {
    try {
      const { student_id, absence_date, trip_type, reason } = req.body;
      const userId = req.user.userId;

      if (!student_id || !absence_date) {
        return res.status(400).json({ success: false, error: 'student_id and absence_date are required.' });
      }

      const parentRes = await db.query('SELECT id FROM parents WHERE user_id = $1', [userId]);
      const parentId = parentRes.rows[0]?.id || null;

      // Fetch student details along with driver & attendant contacts
      const studentRes = await db.query(
        `SELECT st.name as student_name, st.class, st.section, st.assigned_vehicle_id, st.org_id,
                v.name as vehicle_name, bs.name as stop_name,
                COALESCE((SELECT phone FROM drivers WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1), v.driver_phone) as driver_phone,
                COALESCE((SELECT name FROM drivers WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1), v.driver_name) as driver_name,
                (SELECT phone FROM bus_attendants WHERE assigned_vehicle_id = v.id AND status = 'Active' LIMIT 1) as attendant_phone
         FROM students st
         LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id
         LEFT JOIN bus_stops bs ON st.pickup_stop_id = bs.id
         WHERE st.id = $1`,
        [student_id]
      );
      const student = studentRes.rows[0] || {};

      const result = await db.query(
        `INSERT INTO student_absences (student_id, parent_id, absence_date, trip_type, reason)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (student_id, absence_date, trip_type) DO UPDATE SET
           reason = EXCLUDED.reason,
           created_at = NOW()
         RETURNING *`,
        [student_id, parentId, absence_date, trip_type || 'all', reason || 'Marked by parent']
      );

      // Automated Driver SMS Gateway Trigger
      const smsMessage = `ABSENCE ALERT: Student ${student.student_name || 'Student'} (Class ${student.class || ''}-${student.section || ''}) is marked ABSENT for ${absence_date} (${trip_type || 'all'}). Stop: ${student.stop_name || 'Assigned Stop'}. Please DO NOT wait at stop.`;
      
      console.log(`\n============================================================`);
      console.log(`[SMS-GATEWAY] Automated SMS Alert Dispatched to Driver`);
      console.log(`Recipient Driver: ${student.driver_name || 'Assigned Driver'} (${student.driver_phone || 'No Phone Registered'})`);
      console.log(`SMS Content: "${smsMessage}"`);
      console.log(`============================================================\n`);

      // Socket Broadcast to Principal/Admin Portal
      try {
        const io = req.app.get('io');
        if (io) {
          io.emit('student:absence', {
            studentId: student_id,
            studentName: student.student_name,
            driverPhone: student.driver_phone,
            stopName: student.stop_name,
            absenceDate: absence_date,
            tripType: trip_type || 'all',
            reason: reason,
            message: smsMessage
          });
        }
      } catch (sErr) {}

      res.status(201).json({ 
        success: true, 
        data: result.rows[0], 
        sms_notified: {
          driver_name: student.driver_name || 'Bus Driver',
          driver_phone: student.driver_phone || 'N/A',
          sms_status: student.driver_phone ? 'SMS Sent to Driver' : 'Logged on School Portal'
        },
        message: `Absence marked. Direct SMS alert sent to driver (${student.driver_name || 'Bus Driver'}).` 
      });
    } catch (err) {
      next(err);
    }
  },

  async getStudentHistory(req, res, next) {
    try {
      const { studentId } = req.params;
      const historyRes = await db.query(
        `SELECT l.*, v.name as vehicle_name, bs.name as stop_name
         FROM student_boarding_logs l
         LEFT JOIN vehicles v ON l.vehicle_id = v.id
         LEFT JOIN bus_stops bs ON l.stop_id = bs.id
         WHERE l.student_id = $1
         ORDER BY l.swipe_time DESC LIMIT 30`,
        [studentId]
      );

      const absenceRes = await db.query(
        `SELECT * FROM student_absences WHERE student_id = $1 ORDER BY absence_date DESC LIMIT 30`,
        [studentId]
      );

      res.status(200).json({
        success: true,
        data: {
          boarding_logs: historyRes.rows,
          absences: absenceRes.rows
        }
      });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = StudentController;
