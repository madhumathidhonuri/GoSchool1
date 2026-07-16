const { Pool } = require('pg');

const pool = new Pool({
  host: '127.0.0.1',
  port: 5432,
  database: 'fueltracks',
  user: 'postgres',
  password: 'achyu'
});

async function migrate() {
  try {
    await pool.query('BEGIN');
    
    // Add new columns to students
    await pool.query(`
      ALTER TABLE students 
      ADD COLUMN IF NOT EXISTS photo_url VARCHAR,
      ADD COLUMN IF NOT EXISTS middle_name VARCHAR,
      ADD COLUMN IF NOT EXISTS last_name VARCHAR,
      ADD COLUMN IF NOT EXISTS roll_number VARCHAR,
      ADD COLUMN IF NOT EXISTS date_of_birth DATE,
      ADD COLUMN IF NOT EXISTS gender VARCHAR,
      ADD COLUMN IF NOT EXISTS blood_group VARCHAR,
      ADD COLUMN IF NOT EXISTS aadhaar_number VARCHAR,
      
      ADD COLUMN IF NOT EXISTS school_id UUID,
      ADD COLUMN IF NOT EXISTS academic_year VARCHAR,
      ADD COLUMN IF NOT EXISTS house VARCHAR,
      ADD COLUMN IF NOT EXISTS shift VARCHAR,
      ADD COLUMN IF NOT EXISTS admission_date DATE,
      
      ADD COLUMN IF NOT EXISTS father_name VARCHAR,
      ADD COLUMN IF NOT EXISTS mother_name VARCHAR,
      ADD COLUMN IF NOT EXISTS guardian_name VARCHAR,
      ADD COLUMN IF NOT EXISTS relationship VARCHAR,
      ADD COLUMN IF NOT EXISTS secondary_mobile VARCHAR,
      ADD COLUMN IF NOT EXISTS whatsapp_number VARCHAR,
      ADD COLUMN IF NOT EXISTS email VARCHAR,
      ADD COLUMN IF NOT EXISTS address_line VARCHAR,
      ADD COLUMN IF NOT EXISTS city VARCHAR,
      ADD COLUMN IF NOT EXISTS state VARCHAR,
      ADD COLUMN IF NOT EXISTS pin_code VARCHAR,
      
      ADD COLUMN IF NOT EXISTS transport_required BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS seat_number VARCHAR,
      
      ADD COLUMN IF NOT EXISTS emergency_contact_name VARCHAR,
      ADD COLUMN IF NOT EXISTS emergency_mobile VARCHAR,
      ADD COLUMN IF NOT EXISTS alternate_emergency_contact VARCHAR,
      ADD COLUMN IF NOT EXISTS medical_conditions TEXT,
      ADD COLUMN IF NOT EXISTS allergies TEXT,
      ADD COLUMN IF NOT EXISTS special_needs TEXT,
      ADD COLUMN IF NOT EXISTS doctor_name VARCHAR,
      ADD COLUMN IF NOT EXISTS doctor_contact VARCHAR,
      
      ADD COLUMN IF NOT EXISTS rfid_issue_date DATE,
      ADD COLUMN IF NOT EXISTS attendance_enabled BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS parent_notification_enabled BOOLEAN DEFAULT true,
      
      ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb;
    `);

    await pool.query('COMMIT');
    console.log('Migration completed successfully!');
  } catch (err) {
    await pool.query('ROLLBACK');
    console.error('Migration failed:', err);
  } finally {
    pool.end();
  }
}

migrate();
