-- Migration script to add dynamic settings columns to organization_profiles

ALTER TABLE organization_profiles
ADD COLUMN IF NOT EXISTS working_days VARCHAR(100) DEFAULT 'Monday to Friday',
ADD COLUMN IF NOT EXISTS morning_shift_start TIME DEFAULT '06:30:00',
ADD COLUMN IF NOT EXISTS evening_shift_start TIME DEFAULT '14:30:00',
ADD COLUMN IF NOT EXISTS school_timings VARCHAR(100) DEFAULT '08:00 AM - 02:30 PM',
ADD COLUMN IF NOT EXISTS speed_limit_kmh INT DEFAULT 50,
ADD COLUMN IF NOT EXISTS geofence_radius_m INT DEFAULT 100,
ADD COLUMN IF NOT EXISTS pickup_buffer_mins INT DEFAULT 5,
ADD COLUMN IF NOT EXISTS drop_buffer_mins INT DEFAULT 5,
ADD COLUMN IF NOT EXISTS sms_api_key VARCHAR(255),
ADD COLUMN IF NOT EXISTS sms_sender_id VARCHAR(50),
ADD COLUMN IF NOT EXISTS push_fcm_key VARCHAR(255),
ADD COLUMN IF NOT EXISTS push_package_name VARCHAR(100),
ADD COLUMN IF NOT EXISTS voice_ivr_url VARCHAR(255),
ADD COLUMN IF NOT EXISTS voice_caller_id VARCHAR(50);
