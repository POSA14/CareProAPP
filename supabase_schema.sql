-- ─────────────────────────────────────────────────────────────────────────────
-- CareNote Pro — Supabase Schema
-- Paste this into:  Supabase Dashboard → SQL Editor → New Query → Run
-- Safe to re-run: uses IF NOT EXISTS / DROP POLICY IF EXISTS.
-- ─────────────────────────────────────────────────────────────────────────────

-- 1) RESIDENTS  ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS residents (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  initials         TEXT,
  color            TEXT,
  room             TEXT,
  dob              TEXT,
  nhs_no           TEXT,
  gp               TEXT,
  gp_phone         TEXT,
  allergies        JSONB DEFAULT '[]',
  risks            JSONB DEFAULT '[]',
  key_worker       TEXT,
  communication    TEXT,
  emergency        TEXT,
  notes            JSONB DEFAULT '[]',
  meds             JSONB DEFAULT '[]',
  controlled_drugs JSONB DEFAULT '[]',
  incidents        JSONB DEFAULT '[]',
  ai_history       JSONB DEFAULT '[]',
  care_plan_data   JSONB DEFAULT '{}',
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 2) SHIFTS / ROTA  ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shifts (
  id          TEXT PRIMARY KEY,
  staff_id    TEXT,
  staff_name  TEXT,
  date        TEXT,
  shift       TEXT,
  start       TEXT,
  end_time    TEXT,
  hours       NUMERIC,
  notes       TEXT,
  status      TEXT DEFAULT 'scheduled',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 3) BETA REVIEWER REGISTRATIONS  ────────────────────────────────────────────
--    Captured from the "Register to Review" form on the login screen.
CREATE TABLE IF NOT EXISTS beta_registrations (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT,
  email       TEXT,
  role        TEXT,
  org         TEXT,
  reason      TEXT,
  summary     TEXT,                 -- AI 1-sentence summary of "reason" (Claude)
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 4) IN-APP FEEDBACK  ────────────────────────────────────────────────────────
--    Captured from Settings → "💬 Share Feedback" after a user has explored the app.
CREATE TABLE IF NOT EXISTS feedback (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name       TEXT,                 -- logged-in user's name (if any)
  email      TEXT,                 -- optional reply email
  role       TEXT,                 -- role of the user when they submitted
  rating     INT,                  -- 1–5 stars (nullable)
  category   TEXT,                 -- Bug / Feature idea / Praise / etc.
  message    TEXT NOT NULL,        -- the actual feedback
  summary    TEXT,                 -- AI 1-sentence summary of "message" (Claude)
  page       TEXT,                 -- which screen they were on
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Safe migration for existing installs — adds the summary column if missing.
ALTER TABLE beta_registrations ADD COLUMN IF NOT EXISTS summary TEXT;
ALTER TABLE feedback           ADD COLUMN IF NOT EXISTS summary TEXT;

-- ─────────────────────────────────────────────────────────────────────────────
-- ROW-LEVEL SECURITY
-- Public anon users (the people filling the forms) can INSERT only.
-- Reading the rows requires the service_role key — i.e. only you can read them
-- via the Supabase Dashboard (Table Editor / SQL Editor).
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE residents          ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts             ENABLE ROW LEVEL SECURITY;
ALTER TABLE beta_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback           ENABLE ROW LEVEL SECURITY;

-- Residents + Shifts: app needs full read/write for the demo
DROP POLICY IF EXISTS "allow_all_residents" ON residents;
CREATE POLICY "allow_all_residents" ON residents
  FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "allow_all_shifts" ON shifts;
CREATE POLICY "allow_all_shifts" ON shifts
  FOR ALL USING (true) WITH CHECK (true);

-- Beta registrations: anyone can submit, no one can read via anon key
DROP POLICY IF EXISTS "anon_insert_beta_registrations" ON beta_registrations;
CREATE POLICY "anon_insert_beta_registrations" ON beta_registrations
  FOR INSERT TO anon WITH CHECK (true);

-- Feedback: same — public can write, only you can read
DROP POLICY IF EXISTS "anon_insert_feedback" ON feedback;
CREATE POLICY "anon_insert_feedback" ON feedback
  FOR INSERT TO anon WITH CHECK (true);

-- ─────────────────────────────────────────────────────────────────────────────
-- HOW TO EXPORT TO CSV
-- ─────────────────────────────────────────────────────────────────────────────
-- Supabase Dashboard → Table Editor → select 'beta_registrations' or 'feedback'
--   → top-right menu (•••) → Export data → "Export table as CSV"
--
-- Or run in SQL Editor and click "Download CSV" on the result:
--   SELECT * FROM feedback           ORDER BY created_at DESC;
--   SELECT * FROM beta_registrations ORDER BY created_at DESC;
