-- ClubFolio Security Hardening Migration (D1 / SQLite)
-- Note: worker/index.ts also applies these schema changes idempotently at runtime.

-- #4: Bind Google Workspace / OAuth accounts to Google's immutable `sub` claim
ALTER TABLE auth_users ADD COLUMN google_sub TEXT;
CREATE INDEX IF NOT EXISTS idx_auth_users_google_sub ON auth_users (google_sub);

-- #5: Server-side token revocation for logged-out/deleted sessions & single-use pending admin tokens
CREATE TABLE IF NOT EXISTS revoked_tokens (
  jti TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_revoked_tokens_expires_at ON revoked_tokens (expires_at);
