-- ============================================================
-- TARGET AUDIENCE ANNOUNCEMENTS MIGRATION
-- Adds support for filtering notices by target audience (Primary, Secondary, Higher Secondary, Specific Class)
-- ============================================================

ALTER TABLE school_announcements 
  ADD COLUMN IF NOT EXISTS target_audience VARCHAR(50) DEFAULT 'All',
  ADD COLUMN IF NOT EXISTS target_class VARCHAR(50);
