-- Fix routes table
ALTER TABLE routes 
  ADD COLUMN IF NOT EXISTS vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS attendant_id UUID REFERENCES bus_attendants(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS distance VARCHAR(50),
  ADD COLUMN IF NOT EXISTS estimated_time VARCHAR(50),
  ADD COLUMN IF NOT EXISTS route_code VARCHAR(50),
  ADD COLUMN IF NOT EXISTS route_type VARCHAR(50) DEFAULT 'Both',
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS max_students INTEGER,
  ADD COLUMN IF NOT EXISTS enable_parent_notifications BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS enable_student_attendance BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS emergency_contact_number VARCHAR(20),
  ADD COLUMN IF NOT EXISTS route_notes TEXT;

ALTER TABLE routes ALTER COLUMN coordinates DROP NOT NULL;

-- Fix bus_stops table
ALTER TABLE bus_stops
  ADD COLUMN IF NOT EXISTS morning_arrival_time TIME,
  ADD COLUMN IF NOT EXISTS morning_departure_time TIME,
  ADD COLUMN IF NOT EXISTS evening_arrival_time TIME,
  ADD COLUMN IF NOT EXISTS evening_departure_time TIME,
  ADD COLUMN IF NOT EXISTS stop_order INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS pickup_drop VARCHAR(20) DEFAULT 'Both',
  ADD COLUMN IF NOT EXISTS stop_code VARCHAR(50),
  ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES schools(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS address TEXT,
  ADD COLUMN IF NOT EXISTS landmark TEXT,
  ADD COLUMN IF NOT EXISTS estimated_waiting_time INTEGER;

-- Create route_allocations table
CREATE TABLE IF NOT EXISTS route_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id UUID REFERENCES routes(id) ON DELETE CASCADE NOT NULL,
  vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES drivers(id) ON DELETE SET NULL,
  attendant_id UUID REFERENCES bus_attendants(id) ON DELETE SET NULL,
  backup_bus_id UUID REFERENCES vehicles(id) ON DELETE SET NULL,
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
