-- Add substitute/backup bus columns to vehicles table
ALTER TABLE vehicles 
  ADD COLUMN IF NOT EXISTS substitute_vehicle_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS substitute_vehicle_plate VARCHAR(50),
  ADD COLUMN IF NOT EXISTS is_substitute_active BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS substitute_reason TEXT;
