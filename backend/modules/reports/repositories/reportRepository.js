const db = require('../../../config/db');

class ReportRepository {
  /**
   * Trip Report (Ignition / Speed based contiguous sequences)
   * We use the 'is_moving' flag: speed > 0 OR ignition = true.
   */
  async getTrips(vehicleId, startDate, endDate) {
    const query = `
      WITH flagged AS (
          SELECT 
              lat, lng, speed, device_time, odometer,
              (ignition = true OR speed > 0) as is_moving
          FROM gps_points
          WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
          ORDER BY device_time
      ),
      state_changes AS (
          SELECT 
              *,
              CASE WHEN is_moving != LAG(is_moving) OVER (ORDER BY device_time) 
                   OR LAG(is_moving) OVER (ORDER BY device_time) IS NULL 
              THEN 1 ELSE 0 END as is_change
          FROM flagged
      ),
      islands AS (
          SELECT 
              *,
              SUM(is_change) OVER (ORDER BY device_time) as trip_id
          FROM state_changes
      )
      SELECT 
          MIN(device_time) as start_time,
          MAX(device_time) as end_time,
          (ARRAY_AGG(lat ORDER BY device_time ASC))[1] as start_lat,
          (ARRAY_AGG(lng ORDER BY device_time ASC))[1] as start_lng,
          (ARRAY_AGG(lat ORDER BY device_time DESC))[1] as end_lat,
          (ARRAY_AGG(lng ORDER BY device_time DESC))[1] as end_lng,
          MAX(speed) as max_speed,
          AVG(speed) as avg_speed,
          COALESCE(MAX(NULLIF(odometer, 0)) - MIN(NULLIF(odometer, 0)), 0) as distance,
          EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) as duration_seconds
      FROM islands
      WHERE is_moving = true
      GROUP BY trip_id
      HAVING EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) > 60 -- Only trips > 1 minute
      ORDER BY start_time;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows;
  }

  /**
   * Daily Distance Report
   */
  async getDailyDistance(vehicleId, startDate, endDate) {
    const query = `
      SELECT 
          DATE(device_time AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata') as date,
          COALESCE(MIN(NULLIF(odometer, 0)), 0) as start_odometer,
          COALESCE(MAX(NULLIF(odometer, 0)), 0) as end_odometer,
          COALESCE(MAX(NULLIF(odometer, 0)) - MIN(NULLIF(odometer, 0)), 0) as distance_travelled,
          COUNT(*) as point_count
      FROM gps_points
      WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
      GROUP BY DATE(device_time AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Kolkata')
      ORDER BY date;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows;
  }

  /**
   * Vehicle Activity Report (Time categorization)
   */
  async getActivity(vehicleId, startDate, endDate) {
    const query = `
      WITH time_diffs AS (
          SELECT 
              device_time,
              speed,
              ignition,
              odometer,
              COALESCE(EXTRACT(EPOCH FROM (LEAD(device_time) OVER (ORDER BY device_time) - device_time)), 0) as duration_seconds
          FROM gps_points
          WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
      )
      SELECT 
          SUM(CASE WHEN speed > 0 THEN duration_seconds ELSE 0 END) as running_seconds,
          SUM(CASE WHEN speed = 0 AND ignition = true THEN duration_seconds ELSE 0 END) as idle_seconds,
          SUM(CASE WHEN speed = 0 AND (ignition = false OR ignition IS NULL) THEN duration_seconds ELSE 0 END) as stopped_seconds,
          COALESCE(MAX(NULLIF(odometer, 0)) - MIN(NULLIF(odometer, 0)), 0) as distance_travelled
      FROM time_diffs;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows[0];
  }

  /**
   * Route History Report (Raw points)
   */
  async getRouteHistory(vehicleId, startDate, endDate) {
    const query = `
      SELECT lat, lng, speed, ignition, device_time, odometer
      FROM gps_points
      WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
      ORDER BY device_time
      LIMIT 10000; -- Limit to prevent huge memory spikes, downsampling can be implemented if needed
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows;
  }

  /**
   * Ignition Report
   */
  async getIgnitionEvents(vehicleId, startDate, endDate) {
    const query = `
      WITH lagged AS (
          SELECT 
              device_time, lat, lng, ignition,
              LAG(ignition) OVER (ORDER BY device_time) as prev_ignition
          FROM gps_points
          WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
      )
      SELECT 
          device_time, lat, lng, 
          CASE WHEN ignition = true THEN 'ON' ELSE 'OFF' END as event_type
      FROM lagged
      WHERE ignition IS NOT NULL AND (prev_ignition IS NULL OR prev_ignition != ignition)
      ORDER BY device_time;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows;
  }
  /**
   * Overspeeding Report
   */
  async getOverspeeding(vehicleId, startDate, endDate, speedLimit = 60) {
    const query = `
      WITH flagged AS (
          SELECT lat, lng, speed, device_time, odometer,
                 (speed > $4) as is_overspeeding
          FROM gps_points
          WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
          ORDER BY device_time
      ),
      state_changes AS (
          SELECT *,
                 CASE WHEN is_overspeeding != LAG(is_overspeeding) OVER (ORDER BY device_time) 
                      OR LAG(is_overspeeding) OVER (ORDER BY device_time) IS NULL 
                 THEN 1 ELSE 0 END as is_change
          FROM flagged
      ),
      islands AS (
          SELECT *, SUM(is_change) OVER (ORDER BY device_time) as event_id
          FROM state_changes
      )
      SELECT 
          MIN(device_time) as start_time, MAX(device_time) as end_time,
          (ARRAY_AGG(lat ORDER BY device_time ASC))[1] as lat,
          (ARRAY_AGG(lng ORDER BY device_time ASC))[1] as lng,
          MAX(speed) as max_speed, AVG(speed) as avg_speed,
          EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) as duration_seconds,
          COALESCE(MAX(NULLIF(odometer, 0)) - MIN(NULLIF(odometer, 0)), 0) as distance
      FROM islands
      WHERE is_overspeeding = true
      GROUP BY event_id
      HAVING EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) > 0
      ORDER BY start_time;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate, speedLimit]);
    return res.rows;
  }

  /**
   * Stoppage Report
   */
  async getStoppages(vehicleId, startDate, endDate) {
    const query = `
      WITH flagged AS (
          SELECT lat, lng, speed, device_time, odometer, ignition,
                 CASE 
                    WHEN speed > 0 THEN 'Moving'
                    WHEN speed = 0 AND ignition = true THEN 'Idle'
                    ELSE 'Parked' 
                 END as status
          FROM gps_points
          WHERE vehicle_id = $1 AND device_time BETWEEN $2 AND $3
          ORDER BY device_time
      ),
      state_changes AS (
          SELECT *,
                 CASE WHEN status != LAG(status) OVER (ORDER BY device_time) 
                      OR LAG(status) OVER (ORDER BY device_time) IS NULL 
                 THEN 1 ELSE 0 END as is_change
          FROM flagged
      ),
      islands AS (
          SELECT *, SUM(is_change) OVER (ORDER BY device_time) as event_id
          FROM state_changes
      )
      SELECT 
          status,
          MIN(device_time) as start_time, MAX(device_time) as end_time,
          (ARRAY_AGG(lat ORDER BY device_time ASC))[1] as lat,
          (ARRAY_AGG(lng ORDER BY device_time ASC))[1] as lng,
          EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) as duration_seconds
      FROM islands
      GROUP BY event_id, status
      HAVING EXTRACT(EPOCH FROM (MAX(device_time) - MIN(device_time))) >= 60
      ORDER BY start_time;
    `;
    const res = await db.query(query, [vehicleId, startDate, endDate]);
    return res.rows;
  }

  /**
   * Consolidated Report (Org-level Activity)
   */
  async getConsolidatedActivity(orgId, startDate, endDate) {
    const query = `
      WITH time_diffs AS (
          SELECT 
              g.vehicle_id, g.device_time, g.speed, g.ignition, g.odometer,
              COALESCE(EXTRACT(EPOCH FROM (LEAD(g.device_time) OVER (PARTITION BY g.vehicle_id ORDER BY g.device_time) - g.device_time)), 0) as duration_seconds
          FROM gps_points g
          JOIN vehicles v ON g.vehicle_id = v.id
          WHERE v.org_id = $1 AND g.device_time BETWEEN $2 AND $3
      )
      SELECT 
          t.vehicle_id, v.name as vehicle_name, v.plate,
          SUM(CASE WHEN t.speed > 0 THEN t.duration_seconds ELSE 0 END) as running_seconds,
          SUM(CASE WHEN t.speed = 0 AND t.ignition = true THEN t.duration_seconds ELSE 0 END) as idle_seconds,
          SUM(CASE WHEN t.speed = 0 AND (t.ignition = false OR t.ignition IS NULL) THEN t.duration_seconds ELSE 0 END) as stopped_seconds,
          COALESCE(MAX(NULLIF(t.odometer, 0)) - MIN(NULLIF(t.odometer, 0)), 0) as distance_travelled
      FROM time_diffs t
      JOIN vehicles v ON t.vehicle_id = v.id
      GROUP BY t.vehicle_id, v.name, v.plate
      ORDER BY v.name;
    `;
    const res = await db.query(query, [orgId, startDate, endDate]);
    return res.rows;
  }

  /**
   * Student Attendance Report
   */
  async getStudentAttendance(filters, startDate, endDate) {
    let query = `
      SELECT 
          l.swipe_time,
          l.swipe_type,
          l.status,
          s.name as student_name,
          s.admission_number,
          v.name as vehicle_name,
          g.name as stop_name,
          l.lat,
          l.lng
      FROM student_boarding_logs l
      JOIN students s ON l.student_id = s.id
      JOIN vehicles v ON l.vehicle_id = v.id
      LEFT JOIN geofences g ON l.stop_id = g.id
      WHERE l.swipe_time BETWEEN $1 AND $2
    `;
    const params = [startDate, endDate];
    
    if (filters.orgId) {
      params.push(filters.orgId);
      query += ` AND s.org_id = $${params.length}`;
    }
    
    if (filters.vehicleId) {
      params.push(filters.vehicleId);
      query += ` AND l.vehicle_id = $${params.length}`;
    }

    query += ` ORDER BY l.swipe_time DESC`;

    const res = await db.query(query, params);
    return res.rows;
  }

  /**
   * Late Arrival Report
   */
  async getLateArrivals(filters, startDate, endDate, thresholdTime = '08:30:00') {
    let query = `
      SELECT 
          t.id as trip_id,
          t.trip_type,
          t.status,
          t.scheduled_date,
          t.started_at,
          t.ended_at,
          v.name as vehicle_name,
          v.plate as vehicle_plate,
          r.name as route_name
      FROM bus_trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      LEFT JOIN routes r ON t.route_id = r.id
      WHERE t.trip_type = 'pickup' 
        AND t.scheduled_date BETWEEN $1::date AND $2::date
        AND t.ended_at::time > $3::time
    `;
    const params = [startDate, endDate, thresholdTime];
    
    if (filters.orgId) {
      params.push(filters.orgId);
      query += ` AND v.org_id = $${params.length}`;
    }
    
    if (filters.vehicleId) {
      params.push(filters.vehicleId);
      query += ` AND t.vehicle_id = $${params.length}`;
    }

    query += ` ORDER BY t.ended_at DESC`;

    const res = await db.query(query, params);
    return res.rows;
  }

  /**
   * Student No-Show Report
   */
  async getStudentNoShows(filters, startDate, endDate) {
    let query = `
      SELECT 
          s.id as student_id,
          s.name as student_name,
          s.admission_number,
          s.parent_phone,
          v.name as assigned_vehicle,
          r.name as assigned_route
      FROM students s
      LEFT JOIN vehicles v ON s.assigned_vehicle_id = v.id
      LEFT JOIN routes r ON s.assigned_route_id = r.id
      WHERE s.assigned_vehicle_id IS NOT NULL
        AND NOT EXISTS (
            SELECT 1 FROM student_boarding_logs l 
            WHERE l.student_id = s.id 
              AND l.swipe_time BETWEEN $1 AND $2
              AND l.swipe_type = 'board'
        )
    `;
    const params = [startDate, endDate];

    if (filters.orgId) {
      params.push(filters.orgId);
      query += ` AND s.org_id = $${params.length}`;
    }
    
    if (filters.vehicleId) {
      params.push(filters.vehicleId);
      query += ` AND s.assigned_vehicle_id = $${params.length}`;
    }

    query += ` ORDER BY s.name ASC`;

    const res = await db.query(query, params);
    return res.rows;
  }

  /**
   * SOS & Emergency Incident Report
   */
  async getSosAlerts(filters, startDate, endDate) {
    let query = `
      SELECT 
          a.id,
          a.alert_type,
          a.alert_text,
          a.lat,
          a.lng,
          a.device_time,
          v.name as vehicle_name,
          v.plate as vehicle_plate
      FROM alerts a
      JOIN vehicles v ON a.vehicle_id = v.id
      WHERE a.alert_type IN ('sos', 'emergency', 'panic')
        AND a.device_time BETWEEN $1 AND $2
    `;
    const params = [startDate, endDate];
    
    if (filters.orgId) {
      params.push(filters.orgId);
      query += ` AND v.org_id = $${params.length}`;
    }
    
    if (filters.vehicleId) {
      params.push(filters.vehicleId);
      query += ` AND a.vehicle_id = $${params.length}`;
    }

    query += ` ORDER BY a.device_time DESC`;

    const res = await db.query(query, params);
    return res.rows;
  }
}

module.exports = new ReportRepository();
