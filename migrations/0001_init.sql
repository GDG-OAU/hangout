CREATE TABLE IF NOT EXISTS attendees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_attendees_created_at ON attendees(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendees_name ON attendees(name COLLATE NOCASE);
