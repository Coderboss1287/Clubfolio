-- Clubfolio Query Performance Indexes (D1 / SQLite)
-- Additive only — do NOT edit 0001_security_hardening.sql.
-- Covers WHERE / ORDER BY expressions used in worker/index.ts that are not
-- already satisfied by PRIMARY KEY, UNIQUE (case-sensitive binary), or existing indexes.
-- Note: Runtime tables (rate_limits, club_portfolios, brand_offers, club_pitches,
-- sponsorship_inquiries, auth_users) are created idempotently by worker/index.ts.
-- Test against an initialized LOCAL D1 database first before applying remotely.

-- Cleanup: DELETE FROM rate_limits WHERE reset_at <= ?
CREATE INDEX IF NOT EXISTS idx_rate_limits_reset_at
  ON rate_limits (reset_at);

-- Account deletion: WHERE LOWER(owner_email) = ? OR (COALESCE(TRIM(owner_email), '') = '' AND LOWER(contact_email) = ?)
CREATE INDEX IF NOT EXISTS idx_club_portfolios_owner_email_lower
  ON club_portfolios (LOWER(owner_email));
CREATE INDEX IF NOT EXISTS idx_club_portfolios_legacy_contact_email
  ON club_portfolios (LOWER(contact_email))
  WHERE COALESCE(TRIM(owner_email), '') = '';

-- Account export/delete uses LOWER(owner_email) (binary UNIQUE does not cover LOWER())
CREATE INDEX IF NOT EXISTS idx_brand_offers_owner_email_lower
  ON brand_offers (LOWER(owner_email));
-- Admin directory: SELECT * FROM brand_offers ORDER BY updated_at DESC
CREATE INDEX IF NOT EXISTS idx_brand_offers_updated_at
  ON brand_offers (updated_at DESC);

-- Account export/delete: WHERE LOWER(club_email) = ? ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_club_pitches_club_email_created_at
  ON club_pitches (LOWER(club_email), created_at DESC);
-- Admin directory: SELECT * FROM club_pitches ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_club_pitches_created_at
  ON club_pitches (created_at DESC);

-- Account export/delete: WHERE LOWER(brand_email) = ? ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_sponsorship_inquiries_brand_email_created_at
  ON sponsorship_inquiries (LOWER(brand_email), created_at DESC);
-- Admin directory: SELECT * FROM sponsorship_inquiries ORDER BY created_at DESC
CREATE INDEX IF NOT EXISTS idx_sponsorship_inquiries_created_at
  ON sponsorship_inquiries (created_at DESC);

-- Account preferences/export/delete: WHERE LOWER(email) = ? (binary PK does not cover LOWER())
CREATE INDEX IF NOT EXISTS idx_auth_users_email_lower
  ON auth_users (LOWER(email));
-- Admin directory: WHERE LOWER(COALESCE(role, '')) = 'brand' ORDER BY updated_at DESC
CREATE INDEX IF NOT EXISTS idx_auth_users_role_updated_at
  ON auth_users (LOWER(COALESCE(role, '')), updated_at DESC);
