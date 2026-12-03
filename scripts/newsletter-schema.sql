CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  subscriber_id TEXT NOT NULL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  language TEXT NOT NULL CHECK(language IN ('uk','en','it','ru')),
  confirm_hash TEXT UNIQUE,
  requested_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  confirmed_at INTEGER,
  consent_version TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS newsletter_limits (
  day TEXT NOT NULL PRIMARY KEY,
  count INTEGER NOT NULL
);
