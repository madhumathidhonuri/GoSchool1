-- ============================================================
-- SCHOOL ANNOUNCEMENTS & CIRCULARS MIGRATION
-- Enables Principals and Admins to post holiday notices & announcements for parents
-- ============================================================

CREATE TABLE IF NOT EXISTS school_announcements (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id         UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title          VARCHAR(255) NOT NULL,
  message        TEXT NOT NULL,
  category       VARCHAR(50) DEFAULT 'Holiday', -- Holiday, Notice, Event, Emergency
  priority       VARCHAR(20) DEFAULT 'Normal',  -- Normal, Important, Urgent
  posted_by_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  posted_by_name VARCHAR(100),
  posted_by_role VARCHAR(50),
  created_at     TIMESTAMP DEFAULT NOW(),
  updated_at     TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_school_announcements_org ON school_announcements(org_id);
