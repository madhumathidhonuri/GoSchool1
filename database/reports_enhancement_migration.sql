-- ============================================================
-- REPORTS & SCHEMAS ENHANCEMENT MIGRATION
-- ============================================================

-- 1. Relax parents notification preference constraint
ALTER TABLE parents DROP CONSTRAINT IF EXISTS parents_notification_preference_check;

-- 2. Create archived_audit_logs if missing
CREATE TABLE IF NOT EXISTS archived_audit_logs (
  LIKE audit_logs INCLUDING ALL
);

-- 3. Create bus_trips table for trip/late-arrival reports
CREATE TABLE IF NOT EXISTS bus_trips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  trip_type VARCHAR(20) DEFAULT 'pickup',
  status VARCHAR(20) DEFAULT 'scheduled',
  scheduled_date DATE DEFAULT CURRENT_DATE,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 4. Create student_boarding_logs table for attendance reports
CREATE TABLE IF NOT EXISTS student_boarding_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE CASCADE,
  stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL,
  swipe_time TIMESTAMP DEFAULT NOW(),
  swipe_type VARCHAR(20) DEFAULT 'boarded',
  status VARCHAR(20) DEFAULT 'success',
  lat DECIMAL(10, 7),
  lng DECIMAL(10, 7),
  created_at TIMESTAMP DEFAULT NOW()
);
