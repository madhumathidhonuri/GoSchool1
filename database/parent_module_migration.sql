-- ============================================================
-- PARENT MODULE ENHANCEMENT MIGRATION
-- ============================================================

-- Create student_absences table
CREATE TABLE IF NOT EXISTS student_absences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES parents(id) ON DELETE SET NULL,
  absence_date DATE NOT NULL,
  trip_type VARCHAR(20) DEFAULT 'all',
  reason TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, absence_date, trip_type)
);
