-- ClubFolio Security Hardening Migration (D1 / SQLite)
-- Note: worker/index.ts also applies these schema changes idempotently at runtime.

-- #4: Bind Google Workspace / OAuth accounts to Google's immutable `sub` claim
ALTER TABLE auth_users ADD COLUMN google_sub TEXT;
CREATE INDEX IF NOT EXISTS idx_auth_users_google_sub ON auth_users (google_sub);
