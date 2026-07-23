-- ============================================================
-- SCHOOL BUS SYSTEM DATABASE MIGRATION
-- Adds support for Schools, Drivers, Attendants, Routes, Stops, Students, Parents
-- ============================================================

-- 1. Schools
CREATE TABLE IF NOT EXISTS schools (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  code        VARCHAR(50) UNIQUE NOT NULL,
  principal   VARCHAR(100),
  transport_manager VARCHAR(100),
  email       VARCHAR(100),
  phone       VARCHAR(20),
  address     TEXT,
  city        VARCHAR(100),
  state       VARCHAR(100),
  pincode     VARCHAR(20),
  logo_url    VARCHAR(255),
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 2. Drivers
CREATE TABLE IF NOT EXISTS drivers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  license_number VARCHAR(50) UNIQUE NOT NULL,
  phone       VARCHAR(20),
  experience  VARCHAR(50),
  assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  medical_expiry DATE,
  status      VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 3. Bus Attendants
CREATE TABLE IF NOT EXISTS bus_attendants (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20),
  assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  status      VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 4. Routes
CREATE TABLE IF NOT EXISTS routes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  vehicle_id  UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id   UUID REFERENCES drivers(id) ON DELETE SET NULL,
  attendant_id UUID REFERENCES bus_attendants(id) ON DELETE SET NULL,
  distance    VARCHAR(50),
  estimated_time VARCHAR(50),
  school_id   UUID REFERENCES schools(id) ON DELETE CASCADE,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 5. Bus Stops
CREATE TABLE IF NOT EXISTS bus_stops (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id    UUID REFERENCES routes(id) ON DELETE CASCADE,
  name        VARCHAR(100) NOT NULL,
  latitude    DECIMAL(10,7) NOT NULL,
  longitude   DECIMAL(10,7) NOT NULL,
  arrival_time TIME,
  departure_time TIME,
  radius      INTEGER DEFAULT 50,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 6. Parents
CREATE TABLE IF NOT EXISTS parents (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE SET NULL,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20) UNIQUE NOT NULL,
  email       VARCHAR(100),
  notification_preference VARCHAR(50) DEFAULT 'Push',
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- 7. Students
CREATE TABLE IF NOT EXISTS students (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  school_id   UUID REFERENCES schools(id) ON DELETE SET NULL,
  parent_id   UUID REFERENCES parents(id) ON DELETE SET NULL,
  name        VARCHAR(100) NOT NULL,
  admission_number VARCHAR(50) UNIQUE NOT NULL,
  class       VARCHAR(20),
  section     VARCHAR(10),
  parent_name VARCHAR(100),
  parent_phone VARCHAR(20),
  assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  assigned_route_id UUID REFERENCES routes(id) ON DELETE SET NULL,
  pickup_stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL,
  drop_stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL,
  rfid_card   VARCHAR(50),
  status      VARCHAR(20) DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive')),
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- Auto-update triggers
CREATE OR REPLACE TRIGGER update_schools_updated_at BEFORE UPDATE ON schools
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_drivers_updated_at BEFORE UPDATE ON drivers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_bus_attendants_updated_at BEFORE UPDATE ON bus_attendants
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_routes_updated_at BEFORE UPDATE ON routes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_bus_stops_updated_at BEFORE UPDATE ON bus_stops
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE TRIGGER update_parents_updated_at BEFORE UPDATE ON parents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
