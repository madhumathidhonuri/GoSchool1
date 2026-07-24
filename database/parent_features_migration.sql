-- ============================================================
-- PARENT PORTAL ENHANCEMENTS MIGRATION
-- Adds tables for Stop Change Requests & Transport Fees
-- ============================================================

-- 1. Stop Change Requests
CREATE TABLE IF NOT EXISTS stop_change_requests (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id            UUID REFERENCES organizations(id) ON DELETE CASCADE,
  student_id        UUID REFERENCES students(id) ON DELETE CASCADE,
  parent_id         UUID REFERENCES parents(id) ON DELETE CASCADE,
  requested_stop_id UUID REFERENCES bus_stops(id) ON DELETE SET NULL,
  requested_stop_name VARCHAR(100),
  start_date        DATE NOT NULL,
  end_date          DATE NOT NULL,
  reason            TEXT,
  status            VARCHAR(20) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);

-- 2. Transport Fees & Digital Receipts
CREATE TABLE IF NOT EXISTS transport_fees (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id            UUID REFERENCES organizations(id) ON DELETE CASCADE,
  student_id        UUID REFERENCES students(id) ON DELETE CASCADE,
  term              VARCHAR(50) NOT NULL, -- Term 1, Term 2, Annual
  amount            DECIMAL(10,2) NOT NULL,
  due_date          DATE NOT NULL,
  status            VARCHAR(20) DEFAULT 'Paid' CHECK (status IN ('Paid', 'Due', 'Overdue')),
  paid_at           TIMESTAMP,
  receipt_no        VARCHAR(50),
  payment_method    VARCHAR(50) DEFAULT 'Online UPI / NetBanking',
  created_at        TIMESTAMP DEFAULT NOW(),
  updated_at        TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_stop_change_student ON stop_change_requests(student_id);
CREATE INDEX IF NOT EXISTS idx_transport_fees_student ON transport_fees(student_id);
