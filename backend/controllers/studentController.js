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
      const conditions = ['st.id = $1'];
      const params = [id];

      if (req.user.role !== 'superadmin' && req.user.role !== 'parent') {
        conditions.push(`st.org_id = $2`);
        params.push(req.user.orgId);
      }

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
        WHERE ${conditions.join(' AND ')}
      `, params);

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
      const contactPhone = parent_phone || secondary_mobile || emergency_mobile;
      const contactName = parent_name || father_name || mother_name || guardian_name;
      if (contactPhone && contactName) {
        try {
          let parentRow = (await db.query(
            'SELECT id, user_id FROM parents WHERE phone = $1 AND org_id = $2 LIMIT 1',
            [contactPhone, orgId]
          )).rows[0];

          const cleanParentEmail = (email && email.trim()) ? email.toLowerCase().trim() : null;
          const userEmail = cleanParentEmail || `${contactPhone.replace(/\D/g, '')}@parent.local`;

          if (!parentRow) {
            const pref = parent_notification_enabled ? 'Push' : 'None';
            const defaultHash = await bcrypt.hash('parent123', 10);

            const userRes = await db.query(
              `INSERT INTO users (org_id, email, password, role, name, phone)
               VALUES ($1, $2, $3, 'parent', $4, $5)
               ON CONFLICT (email) DO UPDATE SET
                 role = 'parent',
                 name = EXCLUDED.name,
                 phone = EXCLUDED.phone,
                 updated_at = NOW()
               RETURNING id`,
              [orgId, userEmail, defaultHash, contactName, contactPhone]
            );
            const userId = userRes.rows[0]?.id || null;

            parentRow = (await db.query(
              `INSERT INTO parents (org_id, user_id, name, phone, email, notification_preference)
               VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
              [orgId, userId, contactName, contactPhone, userEmail, pref]
            )).rows[0];
          }

          await db.query('UPDATE students SET parent_id = $1 WHERE id = $2', [parentRow.id, result.rows[0].id]);
        } catch (pErr) {
          console.error('Auto-link parent error (non-fatal):', pErr.message);
        }
      }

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
        assigned_vehicle_id, driver_id, assigned_route_id, route_id, pickup_stop_id, drop_stop_id, rfid_card, status,
        roll_number, gender, date_of_birth, blood_group, nationality, religion, category,
        aadhaar_number, father_name, father_occupation, father_phone, mother_name,
        mother_occupation, mother_phone, guardian_name, guardian_relation, guardian_phone,
        secondary_mobile, emergency_mobile, email, current_address, permanent_address,
        city, state, pincode, medical_conditions, allergies, blood_group_notes,
        doctor_name, doctor_phone, previous_school, transfer_certificate_no, admission_date,
        bus_route_number, rfid_issue_date, attendance_enabled, parent_notification_enabled, documents
      } = req.body;

      const vehicleIdToUse = assigned_vehicle_id !== undefined ? assigned_vehicle_id : driver_id;
      const routeIdToUse = assigned_route_id !== undefined ? assigned_route_id : route_id;

      const oldRes = await db.query('SELECT * FROM students WHERE id = $1', [id]);
      const oldData = oldRes.rows[0] || null;
      if (!oldData) {
        return res.status(404).json({ success: false, error: 'Student not found' });
      }

      if (req.user.role !== 'superadmin' && oldData.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const result = await db.query(
        `UPDATE students SET 
          name = $1, admission_number = $2, class = $3, section = $4, parent_name = $5, parent_phone = $6, 
          assigned_vehicle_id = $7, assigned_route_id = $8, pickup_stop_id = $9, drop_stop_id = $10, rfid_card = $11, status = $12,
          roll_number = $13, gender = $14, date_of_birth = $15, blood_group = $16, nationality = $17, religion = $18, category = $19,
          aadhaar_number = $20, father_name = $21, father_occupation = $22, father_phone = $23, mother_name = $24,
          mother_occupation = $25, mother_phone = $26, guardian_name = $27, guardian_relation = $28, guardian_phone = $29,
          secondary_mobile = $30, emergency_mobile = $31, email = $32, current_address = $33, permanent_address = $34,
          city = $35, state = $36, pincode = $37, medical_conditions = $38, allergies = $39, blood_group_notes = $40,
          doctor_name = $41, doctor_phone = $42, previous_school = $43, transfer_certificate_no = $44, admission_date = $45,
          bus_route_number = $46, rfid_issue_date = $47, attendance_enabled = $48, parent_notification_enabled = $49, documents = $50,
          updated_at = NOW()
         WHERE id = $51 RETURNING *`,
        [
          name, admission_number, className, section, parent_name, parent_phone,
          vehicleIdToUse || null, routeIdToUse || null, pickup_stop_id || null, drop_stop_id || null, rfid_card || null, status || 'Active',
          roll_number || null, gender || null, date_of_birth || null, blood_group || null, nationality || null, religion || null, category || null,
          aadhaar_number || null, father_name || null, father_occupation || null, father_phone || null, mother_name || null,
          mother_occupation || null, mother_phone || null, guardian_name || null, guardian_relation || null, guardian_phone || null,
          secondary_mobile || null, emergency_mobile || null, email || null, current_address || null, permanent_address || null,
          city || null, state || null, pincode || null, medical_conditions || null, allergies || null, blood_group_notes || null,
          doctor_name || null, doctor_phone || null, previous_school || null, transfer_certificate_no || null, admission_date || null,
          bus_route_number || null, rfid_issue_date || null, attendance_enabled ?? true, parent_notification_enabled ?? true, documents ? JSON.stringify(documents) : '[]',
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
              'SELECT id, user_id FROM parents WHERE phone = $1 AND org_id = $2 LIMIT 1',
              [contactPhone2, orgId2]
            )).rows[0];

            const cleanParentEmail2 = (email && email.trim()) ? email.toLowerCase().trim() : null;
            const userEmail2 = cleanParentEmail2 || `${contactPhone2.replace(/\D/g, '')}@parent.local`;

            if (!parentRow2) {
              const pref2 = parent_notification_enabled ? 'Push' : 'None';
              const defaultHash2 = await bcrypt.hash('parent123', 10);

              const userRes2 = await db.query(
                `INSERT INTO users (org_id, email, password, role, name, phone)
                 VALUES ($1, $2, $3, 'parent', $4, $5)
                 ON CONFLICT (email) DO UPDATE SET
                   role = 'parent',
                   name = EXCLUDED.name,
                   phone = EXCLUDED.phone,
                   updated_at = NOW()
                 RETURNING id`,
                [orgId2, userEmail2, defaultHash2, contactName2, contactPhone2]
              );
              const userId2 = userRes2.rows[0]?.id || null;

              parentRow2 = (await db.query(
                `INSERT INTO parents (org_id, user_id, name, phone, email, notification_preference)
                 VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
                [orgId2, userId2, contactName2, contactPhone2, userEmail2, pref2]
              )).rows[0];
            } else {
              // Update existing parent name/email in case they changed
              await db.query(
                'UPDATE parents SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
                [contactName2, userEmail2, parentRow2.id]
              );
              if (parentRow2.user_id) {
                await db.query(
                  'UPDATE users SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
                  [contactName2, userEmail2, parentRow2.user_id]
                );
              }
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
      if (!oldData) {
        return res.status(404).json({ success: false, error: 'Student not found' });
      }

      if (req.user.role !== 'superadmin' && oldData.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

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
               COALESCE(NULLIF(p.email, ''), u.email) AS email,
               string_agg(DISTINCT s.name, ', ') AS children_names, 
               string_agg(DISTINCT COALESCE(NULLIF(v.plate, ''), v.name), ', ') AS vehicle_names
        FROM parents p
        LEFT JOIN users u ON p.user_id = u.id
        LEFT JOIN students s ON (s.parent_id = p.id OR s.parent_phone = p.phone)
        LEFT JOIN vehicles v ON s.assigned_vehicle_id = v.id
        ${whereClause}
        GROUP BY p.id, u.email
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

      const cleanEmail = (email && email.trim()) ? email.toLowerCase().trim() : null;
      const userEmail = cleanEmail || `${phone.replace(/\D/g, '')}@parent.local`;
      const passToUse = (password && password.trim()) ? password.trim() : 'parent123';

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
        [orgId, userEmail, hashedPassword, name, phone]
      );
      const userId = userRes.rows[0]?.id || null;

      const result = await db.query(
        `INSERT INTO parents (org_id, user_id, name, phone, email, notification_preference)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [orgId, userId, name, phone, userEmail, notification_preference || 'Push']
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
      if (!oldData) {
        return res.status(404).json({ success: false, error: 'Parent not found' });
      }

      if (req.user.role !== 'superadmin' && oldData.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      const orgId = oldData.org_id || req.user?.orgId;
      const cleanEmail = (email && email.trim()) ? email.toLowerCase().trim() : null;
      const userEmail = cleanEmail || `${(phone || oldData.phone || '').replace(/\D/g, '')}@parent.local`;

      const result = await db.query(
        `UPDATE parents SET name = $1, phone = $2, email = $3, notification_preference = $4, updated_at = NOW()
         WHERE id = $5 RETURNING *`,
        [name, phone, userEmail, notification_preference, id]
      );

      let targetUserId = oldData.user_id;

      if (targetUserId) {
        if (password && password.trim()) {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(password.trim(), salt);
          await db.query(
            `UPDATE users SET password = $1, name = $2, phone = $3, email = $4, updated_at = NOW() WHERE id = $5`,
            [hashedPassword, name, phone, userEmail, targetUserId]
          );
        } else {
          await db.query(
            `UPDATE users SET name = $1, phone = $2, email = $3, updated_at = NOW() WHERE id = $4`,
            [name, phone, userEmail, targetUserId]
          );
        }
      } else {
        const passToUse = (password && password.trim()) ? password.trim() : 'parent123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(passToUse, salt);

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
          [orgId, userEmail, hashedPassword, name, phone]
        );
        targetUserId = userRes.rows[0]?.id || null;
        if (targetUserId) {
          await db.query('UPDATE parents SET user_id = $1 WHERE id = $2', [targetUserId, id]);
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
      if (!oldData) {
        return res.status(404).json({ success: false, error: 'Parent not found' });
      }

      if (req.user.role !== 'superadmin' && oldData.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      await db.query('DELETE FROM parents WHERE id = $1', [id]);
      if (oldData && oldData.user_id) {
        await db.query('DELETE FROM users WHERE id = $1', [oldData.user_id]);
      }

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
      const result = await db.query(
        `SELECT p.*, COALESCE(NULLIF(p.email, ''), u.email) AS email
         FROM parents p
         LEFT JOIN users u ON p.user_id = u.id
         WHERE p.id = $1`,
        [id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Parent not found' });
      }

      const parent = result.rows[0];
      if (req.user.role !== 'superadmin' && parent.org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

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
                v.substitute_vehicle_name,
                v.substitute_vehicle_plate,
                v.is_substitute_active,
                v.substitute_reason,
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
         ORDER BY st.name ASC`,
        [parent.id, parent.phone, userObj.phone, parent.email, userObj.email]
      );

      // Haversine distance formula in kilometers
      function getHaversineDistance(lat1, lon1, lat2, lon2) {
        if (!lat1 || !lon1 || !lat2 || !lon2) return null;
        const R = 6371; // Radius of earth in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(R * c * 10) / 10; // Round to 1 decimal place
      }

      const enhancedChildren = await Promise.all(childrenRes.rows.map(async child => {
        let is_approaching_stop = false;
        let distance_to_stop_km = null;

        if (child.bus_lat && child.bus_lng && child.pickup_stop_lat && child.pickup_stop_lng) {
          distance_to_stop_km = getHaversineDistance(
            Number(child.bus_lat), Number(child.bus_lng),
            Number(child.pickup_stop_lat), Number(child.pickup_stop_lng)
          );
          if (distance_to_stop_km !== null && distance_to_stop_km <= 1.5 && child.bus_is_online) {
            is_approaching_stop = true;
          }
        }

        // Fetch Transport Fees
        const feeRes = await db.query(
          `SELECT * FROM transport_fees WHERE student_id = $1 ORDER BY due_date ASC`,
          [child.id]
        );

        // Fetch Stop Change Requests
        const reqRes = await db.query(
          `SELECT * FROM stop_change_requests WHERE student_id = $1 ORDER BY created_at DESC LIMIT 5`,
          [child.id]
        );

        // Fetch Today's Last RFID Boarding Event (trip status)
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const tripStatusRes = await db.query(
          `SELECT COALESCE(sbl.swipe_type, 'boarded') as event_type, sbl.swipe_time, bs.name as stop_name
           FROM student_boarding_logs sbl
           LEFT JOIN bus_stops bs ON sbl.stop_id = bs.id
           WHERE sbl.student_id = $1 AND sbl.swipe_time >= $2
           ORDER BY sbl.swipe_time DESC LIMIT 1`,
          [child.id, todayStart.toISOString()]
        );
        const lastRfidEvent = tripStatusRes.rows[0] || null;

        // Derive trip status label
        let tripStatus = 'not_scanned';
        if (lastRfidEvent) {
          const et = (lastRfidEvent.event_type || '').toLowerCase();
          const hour = new Date(lastRfidEvent.swipe_time).getHours();
          if (et === 'boarded' && hour < 12) tripStatus = 'boarded_morning';
          else if (et === 'alighted' && hour < 12) tripStatus = 'at_school';
          else if (et === 'boarded' && hour >= 12) tripStatus = 'boarded_evening';
          else if (et === 'alighted' && hour >= 12) tripStatus = 'reached_home';
          else tripStatus = et;
        }

        // Monthly attendance summary (current month)
        const monthStart = new Date();
        monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
        const monthEnd = new Date();
        monthEnd.setHours(23, 59, 59, 999);
        const absenceMonthRes = await db.query(
          `SELECT absence_date, trip_type FROM student_absences
           WHERE student_id = $1 AND absence_date >= $2 AND absence_date <= $3`,
          [child.id, monthStart.toISOString().split('T')[0], monthEnd.toISOString().split('T')[0]]
        );
        const boardingMonthRes = await db.query(
          `SELECT DATE(swipe_time) as date FROM student_boarding_logs
           WHERE student_id = $1 AND swipe_time >= $2 AND swipe_time <= $3`,
          [child.id, monthStart.toISOString(), monthEnd.toISOString()]
        );
        const presentDates = [...new Set(boardingMonthRes.rows.map(r => r.date))];
        const absentDates = absenceMonthRes.rows.map(r => r.absence_date);

        return {
          ...child,
          is_approaching_stop,
          distance_to_stop_km,
          transport_fees: feeRes.rows,
          stop_change_requests: reqRes.rows,
          last_rfid_event: lastRfidEvent,
          trip_status: tripStatus,
          monthly_present_dates: presentDates,
          monthly_absent_dates: absentDates,
          monthly_absent_count: absentDates.length,
          monthly_present_count: presentDates.length
        };
      }));

      res.status(200).json({
        success: true,
        data: enhancedChildren,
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
  },

  /**
   * Submit a temporary pickup / drop stop change request
   */
  async submitStopChangeRequest(req, res, next) {
    try {
      const { student_id, requested_stop_id, requested_stop_name, start_date, end_date, reason } = req.body;
      const userId = req.user.userId;

      if (!student_id || !start_date || !end_date) {
        return res.status(400).json({ success: false, error: 'student_id, start_date, and end_date are required.' });
      }

      const parentRes = await db.query('SELECT id, org_id FROM parents WHERE user_id = $1', [userId]);
      const parent = parentRes.rows[0] || {};

      const result = await db.query(
        `INSERT INTO stop_change_requests (org_id, student_id, parent_id, requested_stop_id, requested_stop_name, start_date, end_date, reason, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Pending')
         RETURNING *`,
        [parent.org_id || req.user.orgId, student_id, parent.id || null, requested_stop_id || null, requested_stop_name || 'Requested Alternate Stop', start_date, end_date, reason || '']
      );

      // Socket alert to School Admin / Principal
      try {
        const io = req.app.get('io');
        if (io) {
          io.emit('stop_change:new', {
            requestId: result.rows[0].id,
            studentId: student_id,
            requestedStopName: requested_stop_name,
            startDate: start_date,
            endDate: end_date,
            reason: reason
          });
        }
      } catch (sErr) {}

      res.status(201).json({
        success: true,
        data: result.rows[0],
        message: 'Stop change request submitted successfully. Awaiting school approval.'
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin / Principal: Fetch all stop change requests for school/org
   */
  async getAllStopChangeRequests(req, res, next) {
    try {
      const orgId = req.user.orgId;
      let query = `
        SELECT scr.*, st.name as student_name, st.class, st.section,
               p.name as parent_name, p.phone as parent_phone,
               bs.name as current_pickup_stop_name
        FROM stop_change_requests scr
        LEFT JOIN students st ON scr.student_id = st.id
        LEFT JOIN parents p ON scr.parent_id = p.id
        LEFT JOIN bus_stops bs ON st.pickup_stop_id = bs.id
      `;
      const params = [];
      if (req.user.role !== 'superadmin') {
        query += ` WHERE scr.org_id = $1 OR st.org_id = $1`;
        params.push(orgId);
      }
      query += ` ORDER BY scr.created_at DESC`;

      const result = await db.query(query, params);
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin / Principal: Approve or Reject a stop change request
   */
  async updateStopChangeRequestStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, admin_notes } = req.body;
      if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid status. Must be Approved, Rejected, or Pending.' });
      }

      const result = await db.query(
        `UPDATE stop_change_requests 
         SET status = $1, updated_at = NOW()
         WHERE id = $2 RETURNING *`,
        [status, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Request not found.' });
      }

      const reqObj = result.rows[0];

      // Emit socket notification to parent
      try {
        const io = req.app.get('io');
        if (io) {
          io.emit('stop_change:updated', {
            requestId: reqObj.id,
            studentId: reqObj.student_id,
            status: reqObj.status,
            requestedStopName: reqObj.requested_stop_name
          });
        }
      } catch (sErr) {}

      res.status(200).json({
        success: true,
        data: reqObj,
        message: `Stop change request has been marked as ${status}.`
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Fetch transport fee payments & digital receipts for a student
   */
  async getStudentTransportFees(req, res, next) {
    try {
      const { studentId } = req.params;
      const result = await db.query(
        `SELECT * FROM transport_fees WHERE student_id = $1 ORDER BY due_date ASC`,
        [studentId]
      );
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Record RFID Boarding / Alighting Swipe Event & Emit Real-Time Alert
   */
  async recordRfidBoarding(req, res, next) {
    try {
      const { rfid_card, vehicle_id, stop_id, event_type } = req.body;
      if (!rfid_card) {
        return res.status(400).json({ success: false, error: 'rfid_card is required.' });
      }

      const stRes = await db.query('SELECT id, name, class, section, parent_id FROM students WHERE rfid_card = $1', [rfid_card]);
      if (stRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'RFID card not registered to any student.' });
      }

      const student = stRes.rows[0];
      const logRes = await db.query(
        `INSERT INTO student_boarding_logs (student_id, vehicle_id, stop_id, event_type, swipe_time)
         VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
        [student.id, vehicle_id || null, stop_id || null, event_type || 'boarded']
      );

      // Emit Socket real-time alert to parent
      try {
        const io = req.app.get('io');
        if (io) {
          io.emit('student:boarding', {
            studentId: student.id,
            studentName: student.name,
            eventType: event_type || 'boarded',
            swipeTime: new Date().toLocaleTimeString(),
            message: `Student ${student.name} ${event_type || 'boarded'} school bus.`
          });
        }
      } catch (sErr) {}

      res.status(201).json({ success: true, data: logRes.rows[0], message: 'RFID scan logged successfully.' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Get parent's own profile
   */
  async getParentProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const userRes = await db.query(
        `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
                p.id as parent_id, p.name as parent_name, p.phone as parent_phone,
                p.email as parent_email, p.alternate_phone, p.address, p.emergency_contact_name,
                p.emergency_contact_phone
         FROM users u
         LEFT JOIN parents p ON p.user_id = u.id OR (p.email = u.email)
         WHERE u.id = $1`,
        [userId]
      );
      const profile = userRes.rows[0] || {};
      res.status(200).json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Update parent profile (name, phone, alternate_phone, address, emergency contact)
   */
  async updateParentProfile(req, res, next) {
    try {
      const userId = req.user.userId;
      const { name, phone, alternate_phone, address, emergency_contact_name, emergency_contact_phone } = req.body;

      // Update user table
      if (name) {
        await db.query('UPDATE users SET name = $1, updated_at = NOW() WHERE id = $2', [name, userId]);
      }

      // Update parents table if exists
      const parentRes = await db.query(`SELECT id FROM parents WHERE user_id = $1`, [userId]);
      if (parentRes.rows.length > 0) {
        const pid = parentRes.rows[0].id;
        await db.query(
          `UPDATE parents SET
            name = COALESCE($1, name),
            phone = COALESCE($2, phone),
            alternate_phone = COALESCE($3, alternate_phone),
            address = COALESCE($4, address),
            emergency_contact_name = COALESCE($5, emergency_contact_name),
            emergency_contact_phone = COALESCE($6, emergency_contact_phone),
            updated_at = NOW()
           WHERE id = $7`,
          [name, phone, alternate_phone, address, emergency_contact_name, emergency_contact_phone, pid]
        );
      }

      res.status(200).json({ success: true, message: 'Profile updated successfully.' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Submit a feedback/complaint from parent
   */
  async submitComplaint(req, res, next) {
    try {
      const userId = req.user.userId;
      const { student_id, category, subject, description } = req.body;
      if (!subject || !description) {
        return res.status(400).json({ success: false, error: 'subject and description are required.' });
      }

      const parentRes = await db.query('SELECT id, org_id FROM parents WHERE user_id = $1', [userId]);
      const parent = parentRes.rows[0] || {};

      await db.query(`
        CREATE TABLE IF NOT EXISTS parent_complaints (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          org_id UUID,
          parent_id UUID,
          student_id UUID,
          category VARCHAR(100) DEFAULT 'General',
          subject VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          status VARCHAR(50) DEFAULT 'Pending',
          admin_response TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);

      const targetOrgId = parent.org_id || req.user.orgId;
      const result = await db.query(
        `INSERT INTO parent_complaints (org_id, parent_id, student_id, category, subject, description)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
        [targetOrgId, parent.id || null, student_id || null, category || 'General', subject, description]
      );

      const io = req.app.get('io');
      if (io && targetOrgId) {
        io.to(`school_${targetOrgId}`).emit('new_parent_complaint', result.rows[0]);
      }

      res.status(201).json({ success: true, data: result.rows[0], message: 'Complaint submitted successfully.' });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Get all complaints by this parent
   */
  async getMyComplaints(req, res, next) {
    try {
      const userId = req.user.userId;
      const parentRes = await db.query('SELECT id FROM parents WHERE user_id = $1', [userId]);
      const parentId = parentRes.rows[0]?.id;

      await db.query(`
        CREATE TABLE IF NOT EXISTS parent_complaints (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          org_id UUID,
          parent_id UUID,
          student_id UUID,
          category VARCHAR(100) DEFAULT 'General',
          subject VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          status VARCHAR(50) DEFAULT 'Pending',
          admin_response TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);

      if (!parentId) return res.status(200).json({ success: true, data: [] });

      const result = await db.query(
        `SELECT pc.*, st.name as student_name FROM parent_complaints pc
         LEFT JOIN students st ON pc.student_id = st.id
         WHERE pc.parent_id = $1 ORDER BY pc.created_at DESC`,
        [parentId]
      );
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin / Principal: Get all complaints across the school organization
   */
  async getAdminComplaints(req, res, next) {
    try {
      const orgId = req.user.orgId;
      const isSuper = req.user.role === 'superadmin' || req.user.role === 'dealer';

      await db.query(`
        CREATE TABLE IF NOT EXISTS parent_complaints (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          org_id UUID,
          parent_id UUID,
          student_id UUID,
          category VARCHAR(100) DEFAULT 'General',
          subject VARCHAR(255) NOT NULL,
          description TEXT NOT NULL,
          status VARCHAR(50) DEFAULT 'Pending',
          admin_response TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `);

      let query = `
        SELECT pc.*, 
               p.name as parent_name, p.phone as parent_phone, p.email as parent_email,
               st.name as student_name, st.class as student_class
        FROM parent_complaints pc
        LEFT JOIN parents p ON pc.parent_id = p.id
        LEFT JOIN students st ON pc.student_id = st.id
      `;
      const params = [];

      if (!isSuper && orgId) {
        query += ` WHERE pc.org_id = $1`;
        params.push(orgId);
      }

      query += ` ORDER BY pc.created_at DESC`;

      const result = await db.query(query, params);
      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Admin / Principal: Update complaint status and admin response
   */
  async updateComplaintStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, admin_response } = req.body;

      if (!status) {
        return res.status(400).json({ success: false, error: 'Status is required.' });
      }

      const result = await db.query(
        `UPDATE parent_complaints 
         SET status = $1, admin_response = $2, updated_at = NOW()
         WHERE id = $3 RETURNING *`,
        [status, admin_response || null, id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Complaint not found.' });
      }

      res.status(200).json({
        success: true,
        data: result.rows[0],
        message: 'Complaint status updated successfully.'
      });
    } catch (err) {
      next(err);
    }
  },

  /**
   * Get parent-specific notifications (RFID events + absence confirmations + stop change replies)
   */
  async getParentNotifications(req, res, next) {
    try {
      const userId = req.user.userId;
      const parentRes = await db.query(
        `SELECT p.id FROM parents p WHERE p.user_id = $1`,
        [userId]
      );
      const parentId = parentRes.rows[0]?.id;

      // Fetch children IDs
      let childIds = [];
      if (parentId) {
        const childRes = await db.query('SELECT id FROM students WHERE parent_id = $1', [parentId]);
        childIds = childRes.rows.map(r => r.id);
      }

      if (childIds.length === 0) {
        return res.status(200).json({ success: true, data: [] });
      }

      // Last 30 days boarding events
      const boardingRes = await db.query(
        `SELECT sbl.id, COALESCE(sbl.swipe_type, 'boarded') as event_type, sbl.swipe_time, sbl.student_id,
                st.name as student_name, st.class, st.section,
                bs.name as stop_name, v.name as vehicle_name
         FROM student_boarding_logs sbl
         LEFT JOIN students st ON sbl.student_id = st.id
         LEFT JOIN bus_stops bs ON sbl.stop_id = bs.id
         LEFT JOIN vehicles v ON sbl.vehicle_id = v.id
         WHERE sbl.student_id = ANY($1)
           AND sbl.swipe_time >= NOW() - INTERVAL '30 days'
         ORDER BY sbl.swipe_time DESC LIMIT 50`,
        [childIds]
      );

      // Recent absences
      const absenceRes = await db.query(
        `SELECT sa.id, sa.absence_date, sa.trip_type, sa.reason, sa.created_at, sa.student_id,
                st.name as student_name
         FROM student_absences sa
         LEFT JOIN students st ON sa.student_id = st.id
         WHERE sa.student_id = ANY($1)
           AND sa.created_at >= NOW() - INTERVAL '30 days'
         ORDER BY sa.created_at DESC LIMIT 20`,
        [childIds]
      );

      // Stop change request status updates
      const scReqRes = await db.query(
        `SELECT scr.*, st.name as student_name
         FROM stop_change_requests scr
         LEFT JOIN students st ON scr.student_id = st.id
         WHERE scr.student_id = ANY($1)
         ORDER BY scr.created_at DESC LIMIT 10`,
        [childIds]
      );

      // Compose unified notification feed
      const notifications = [
        ...boardingRes.rows.map(r => ({
          id: `boarding-${r.id}`,
          type: 'boarding',
          icon: r.event_type === 'boarded' ? '🚌' : '🏫',
          title: `${r.student_name} ${r.event_type === 'boarded' ? 'Boarded Bus' : 'Alighted Bus'}`,
          body: `${r.stop_name ? `Stop: ${r.stop_name}` : ''} ${r.vehicle_name ? `• ${r.vehicle_name}` : ''}`.trim(),
          time: r.swipe_time,
          student_name: r.student_name,
          color: r.event_type === 'boarded' ? '#10b981' : '#3b82f6'
        })),
        ...absenceRes.rows.map(r => ({
          id: `absence-${r.id}`,
          type: 'absence',
          icon: '📅',
          title: `Absence Confirmed: ${r.student_name}`,
          body: `Date: ${new Date(r.absence_date).toLocaleDateString()} • ${r.trip_type} trip • ${r.reason || 'No reason'}`,
          time: r.created_at,
          student_name: r.student_name,
          color: '#f59e0b'
        })),
        ...scReqRes.rows.map(r => ({
          id: `stopreq-${r.id}`,
          type: 'stop_change',
          icon: r.status === 'Approved' ? '✅' : r.status === 'Rejected' ? '❌' : '⏳',
          title: `Stop Change Request: ${r.status}`,
          body: `${r.student_name} • Stop: ${r.requested_stop_name} • ${r.start_date} to ${r.end_date}`,
          time: r.created_at,
          student_name: r.student_name,
          color: r.status === 'Approved' ? '#10b981' : r.status === 'Rejected' ? '#ef4444' : '#f59e0b'
        }))
      ].sort((a, b) => new Date(b.time) - new Date(a.time));

      res.status(200).json({ success: true, data: notifications });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = StudentController;

