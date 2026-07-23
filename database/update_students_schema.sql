-- Update Students Schema to match full feature set

-- Drop restrictive constraints
ALTER TABLE students ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES schools(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS last_name VARCHAR(100);
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_status_check;
ALTER TABLE students ALTER COLUMN school_id DROP NOT NULL;
ALTER TABLE students ALTER COLUMN last_name DROP NOT NULL;
ALTER TABLE students DROP CONSTRAINT IF EXISTS students_assigned_stop_id_fkey;

-- Drop deprecated column
ALTER TABLE students DROP COLUMN IF EXISTS assigned_stop_id;

-- Rename existing columns to match controller
DO $$
BEGIN
    IF EXISTS(SELECT * FROM information_schema.columns WHERE table_name='students' and column_name='first_name') THEN
        ALTER TABLE students RENAME COLUMN first_name TO name;
    END IF;
    IF EXISTS(SELECT * FROM information_schema.columns WHERE table_name='students' and column_name='rfid_tag') THEN
        ALTER TABLE students RENAME COLUMN rfid_tag TO rfid_card;
    END IF;
END $$;

-- Add all missing columns
ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES parents(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS school_id UUID REFERENCES schools(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE students ADD COLUMN IF NOT EXISTS admission_number VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS class VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS section VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_phone VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS assigned_vehicle_id UUID REFERENCES vehicles(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS pickup_stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS drop_stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL;
ALTER TABLE students ADD COLUMN IF NOT EXISTS photo_url TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS middle_name VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS roll_number VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS date_of_birth DATE;
ALTER TABLE students ADD COLUMN IF NOT EXISTS gender VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS blood_group VARCHAR(10);
ALTER TABLE students ADD COLUMN IF NOT EXISTS aadhaar_number VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS academic_year VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS house VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS shift VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS admission_date DATE;
ALTER TABLE students ADD COLUMN IF NOT EXISTS father_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS mother_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS guardian_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS relationship VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS secondary_mobile VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS whatsapp_number VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS email VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS address_line TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS city VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS state VARCHAR(50);
ALTER TABLE students ADD COLUMN IF NOT EXISTS pin_code VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS transport_required BOOLEAN DEFAULT false;
ALTER TABLE students ADD COLUMN IF NOT EXISTS seat_number VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS emergency_contact_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS emergency_mobile VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS alternate_emergency_contact VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS medical_conditions TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS allergies TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS special_needs TEXT;
ALTER TABLE students ADD COLUMN IF NOT EXISTS doctor_name VARCHAR(100);
ALTER TABLE students ADD COLUMN IF NOT EXISTS doctor_contact VARCHAR(20);
ALTER TABLE students ADD COLUMN IF NOT EXISTS rfid_issue_date DATE;
ALTER TABLE students ADD COLUMN IF NOT EXISTS attendance_enabled BOOLEAN DEFAULT true;
ALTER TABLE students ADD COLUMN IF NOT EXISTS parent_notification_enabled BOOLEAN DEFAULT true;
ALTER TABLE students ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb;
