CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  favorites TEXT NOT NULL DEFAULT '[]',
  recent TEXT NOT NULL DEFAULT '[]',
  saves TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
