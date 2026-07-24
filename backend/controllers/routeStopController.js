const db = require('../config/db');

const RouteStopController = {
  // --- ROUTES ---
  async getAllRoutes(req, res, next) {
    try {
      const { search } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (req.user.role !== 'superadmin') {
        conditions.push(`r.org_id = $${paramIndex++}`);
        params.push(req.user.orgId);
      }

      if (search) {
        conditions.push(`r.name ILIKE $${paramIndex}`);
        params.push(`%${search}%`);
        paramIndex++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      const result = await db.query(`
        SELECT r.*, 
               s.name as school_name,
               (SELECT COUNT(*) FROM bus_stops bs WHERE bs.route_id = r.id) as total_stops,
               (
                 SELECT json_agg(json_build_object(
                   'id', ra.id,
                   'vehicle_id', ra.vehicle_id,
                   'driver_id', ra.driver_id,
                   'attendant_id', ra.attendant_id,
                   'vehicle_name', v.name,
                   'plate', v.plate,
                   'driver_name', d.name,
                   'attendant_name', a.name
                 ))
                 FROM route_allocations ra
                 LEFT JOIN vehicles v ON ra.vehicle_id = v.id
                 LEFT JOIN drivers d ON ra.driver_id = d.id
                 LEFT JOIN bus_attendants a ON ra.attendant_id = a.id
                 WHERE ra.route_id = r.id
               ) as allocations
        FROM routes r
        LEFT JOIN schools s ON r.school_id = s.id
        ${whereClause} 
        ORDER BY r.created_at DESC
      `, params);

      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async createRoute(req, res, next) {
    try {
      const { 
        name, distance, estimated_time, school_id,
        route_code, route_type, status,
        max_students, enable_parent_notifications, enable_student_attendance,
        emergency_contact_number, route_notes, bus_allocations
      } = req.body;
      const orgId = req.user.role === 'superadmin' ? req.body.org_id || req.user.orgId : req.user.orgId;

      await db.query('BEGIN');

      const routeResult = await db.query(
        `INSERT INTO routes (
          org_id, name, distance, estimated_time, school_id,
          route_code, route_type, status,
          max_students, enable_parent_notifications, enable_student_attendance,
          emergency_contact_number, route_notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
        [
          orgId, name, distance || '', estimated_time || '', school_id || null,
          route_code || null, route_type || 'Both', status || 'Active',
          max_students || null, enable_parent_notifications || false, enable_student_attendance || false,
          emergency_contact_number || null, route_notes || null
        ]
      );
      
      const routeId = routeResult.rows[0].id;

      if (bus_allocations && bus_allocations.length > 0) {
        for (const alloc of bus_allocations) {
          await db.query(
            `INSERT INTO route_allocations (route_id, vehicle_id, driver_id, attendant_id, backup_bus_id, start_time, end_time)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              routeId, alloc.vehicle_id || null, alloc.driver_id || null, alloc.attendant_id || null, 
              alloc.backup_bus_id || null, alloc.start_time || null, alloc.end_time || null
            ]
          );
        }
      }

      await db.query('COMMIT');
      res.status(201).json({ success: true, data: routeResult.rows[0] });
    } catch (err) {
      await db.query('ROLLBACK');
      if (err.code === '23505') {
        return res.status(400).json({ success: false, message: 'A route with this Code or Name already exists. Please use a unique Code.' });
      }
      next(err);
    }
  },

  async updateRoute(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        name, distance, estimated_time, school_id,
        route_code, route_type, status,
        max_students, enable_parent_notifications, enable_student_attendance,
        emergency_contact_number, route_notes, bus_allocations
      } = req.body;

      const checkRes = await db.query('SELECT * FROM routes WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Route not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      await db.query('BEGIN');

      const routeResult = await db.query(
        `UPDATE routes SET 
          name = $1, distance = $2, estimated_time = $3, school_id = $4, 
          route_code = $5, route_type = $6, status = $7,
          max_students = $8, enable_parent_notifications = $9, enable_student_attendance = $10,
          emergency_contact_number = $11, route_notes = $12, updated_at = NOW()
         WHERE id = $13 RETURNING *`,
        [
          name, distance || '', estimated_time || '', school_id || null,
          route_code || null, route_type || 'Both', status || 'Active',
          max_students || null, enable_parent_notifications || false, enable_student_attendance || false,
          emergency_contact_number || null, route_notes || null, id
        ]
      );

      // Re-create allocations
      if (bus_allocations !== undefined) {
        await db.query(`DELETE FROM route_allocations WHERE route_id = $1`, [id]);
        if (bus_allocations.length > 0) {
          for (const alloc of bus_allocations) {
            await db.query(
              `INSERT INTO route_allocations (route_id, vehicle_id, driver_id, attendant_id, backup_bus_id, start_time, end_time)
               VALUES ($1, $2, $3, $4, $5, $6, $7)`,
              [
                id, alloc.vehicle_id || null, alloc.driver_id || null, alloc.attendant_id || null, 
                alloc.backup_bus_id || null, alloc.start_time || null, alloc.end_time || null
              ]
            );
          }
        }
      }

      await db.query('COMMIT');
      res.status(200).json({ success: true, data: routeResult.rows[0] });
    } catch (err) {
      await db.query('ROLLBACK');
      next(err);
    }
  },

  async deleteRoute(req, res, next) {
    try {
      const { id } = req.params;
      const checkRes = await db.query('SELECT * FROM routes WHERE id = $1', [id]);
      if (checkRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Route not found' });
      }

      if (req.user.role !== 'superadmin' && checkRes.rows[0].org_id !== req.user.orgId) {
        return res.status(403).json({ success: false, error: 'Access denied' });
      }

      await db.query('DELETE FROM routes WHERE id = $1', [id]);
      res.status(200).json({ success: true, message: 'Route deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  // --- STOPS ---
  async getAllStops(req, res, next) {
    try {
      const { route_id } = req.query;
      const conditions = [];
      const params = [];
      let paramIndex = 1;

      if (route_id) {
        conditions.push(`route_id = $${paramIndex++}`);
        params.push(route_id);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await db.query(`
        SELECT bs.*, 
               s.name as school_name,
               r.name as route_name,
               (SELECT COUNT(*) FROM students st WHERE st.pickup_stop_id = bs.id OR st.drop_stop_id = bs.id) as students_count,
               (SELECT COUNT(*) FROM students st WHERE (st.pickup_stop_id = bs.id OR st.drop_stop_id = bs.id) AND st.gender = 'Male') as boys_count,
               (SELECT COUNT(*) FROM students st WHERE (st.pickup_stop_id = bs.id OR st.drop_stop_id = bs.id) AND st.gender = 'Female') as girls_count,
               (SELECT string_agg(DISTINCT st.class, ', ') FROM students st WHERE st.pickup_stop_id = bs.id OR st.drop_stop_id = bs.id) as classes_covered
        FROM bus_stops bs
        LEFT JOIN schools s ON bs.school_id = s.id
        LEFT JOIN routes r ON bs.route_id = r.id
        ${whereClause} 
        ORDER BY bs.stop_order ASC, bs.created_at ASC
      `, params);

      res.status(200).json({ success: true, data: result.rows });
    } catch (err) {
      next(err);
    }
  },

  async createStop(req, res, next) {
    try {
      const { 
        route_id, name, latitude, longitude, 
        morning_arrival_time, morning_departure_time, evening_arrival_time, evening_departure_time, 
        radius, stop_order, pickup_drop,
        stop_code, school_id, status, address, landmark, estimated_waiting_time 
      } = req.body;

      const result = await db.query(
        `INSERT INTO bus_stops (
          route_id, name, latitude, longitude, 
          morning_arrival_time, morning_departure_time, evening_arrival_time, evening_departure_time, 
          radius, stop_order, pickup_drop,
          stop_code, school_id, status, address, landmark, estimated_waiting_time
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *`,
        [
          route_id || null, name, latitude || 0, longitude || 0, 
          morning_arrival_time || null, morning_departure_time || null, evening_arrival_time || null, evening_departure_time || null, 
          radius || 50, stop_order || 0, pickup_drop || 'Both',
          stop_code || null, school_id || null, status || 'Active', address || null, landmark || null, estimated_waiting_time || null
        ]
      );
      res.status(201).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async updateStop(req, res, next) {
    try {
      const { id } = req.params;
      const { 
        route_id, name, latitude, longitude, 
        morning_arrival_time, morning_departure_time, evening_arrival_time, evening_departure_time, 
        radius, stop_order, pickup_drop,
        stop_code, school_id, status, address, landmark, estimated_waiting_time 
      } = req.body;

      const result = await db.query(
        `UPDATE bus_stops SET 
          route_id = $1, name = $2, latitude = $3, longitude = $4, 
          morning_arrival_time = $5, morning_departure_time = $6, evening_arrival_time = $7, evening_departure_time = $8, 
          radius = $9, stop_order = $10, pickup_drop = $11, 
          stop_code = $12, school_id = $13, status = $14, address = $15, landmark = $16, estimated_waiting_time = $17,
          updated_at = NOW()
         WHERE id = $18 RETURNING *`,
        [
          route_id || null, name, latitude || 0, longitude || 0, 
          morning_arrival_time || null, morning_departure_time || null, evening_arrival_time || null, evening_departure_time || null, 
          radius || 50, stop_order || 0, pickup_drop || 'Both',
          stop_code || null, school_id || null, status || 'Active', address || null, landmark || null, estimated_waiting_time || null,
          id
        ]
      );
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  },

  async deleteStop(req, res, next) {
    try {
      const { id } = req.params;
      await db.query('DELETE FROM bus_stops WHERE id = $1', [id]);
      res.status(200).json({ success: true, message: 'Stop deleted successfully' });
    } catch (err) {
      next(err);
    }
  },

  async bulkUpdateStops(req, res, next) {
    const client = await db.getClient();
    try {
      const { route_id } = req.params;
      const { stops } = req.body; // Array of stops

      await client.query('BEGIN');
      
      // Delete existing stops for the route
      await client.query('DELETE FROM bus_stops WHERE route_id = $1', [route_id]);
      
      // Insert new stops
      if (stops && stops.length > 0) {
        for (let i = 0; i < stops.length; i++) {
          const stop = stops[i];
          await client.query(
            `INSERT INTO bus_stops (route_id, name, latitude, longitude, morning_arrival_time, morning_departure_time, evening_arrival_time, evening_departure_time, radius, stop_order, pickup_drop)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            [
              route_id, stop.name, stop.latitude || 0, stop.longitude || 0, 
              stop.morning_arrival_time || null, stop.morning_departure_time || null, 
              stop.evening_arrival_time || null, stop.evening_departure_time || null, 
              stop.radius || 50, stop.stop_order || i + 1, stop.pickup_drop || 'Both'
            ]
          );
        }
      }
      
      await client.query('COMMIT');
      res.status(200).json({ success: true, message: 'Stops updated successfully' });
    } catch (err) {
      console.error('Error in bulkUpdateStops:', err);
      await client.query('ROLLBACK');
      next(err);
    } finally {
      client.release();
    }
  },

  async assignStudentsToStop(req, res, next) {
    try {
      const { id } = req.params;
      const { studentIds, stopType } = req.body;

      if (!Array.isArray(studentIds) || studentIds.length === 0) {
        return res.status(400).json({ success: false, message: 'studentIds array is required' });
      }

      const columnToUpdate = stopType === 'Drop' ? 'drop_stop_id' : (stopType === 'Both' ? 'pickup_stop_id, drop_stop_id' : 'pickup_stop_id');

      let query = '';
      if (stopType === 'Both') {
         query = `UPDATE students SET pickup_stop_id = $1, drop_stop_id = $1 WHERE id = ANY($2::uuid[]) RETURNING *`;
      } else {
         query = `UPDATE students SET ${columnToUpdate} = $1 WHERE id = ANY($2::uuid[]) RETURNING *`;
      }

      const result = await db.query(query, [id, studentIds]);
      res.status(200).json({ success: true, data: result.rows, message: 'Students assigned successfully' });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = RouteStopController;
