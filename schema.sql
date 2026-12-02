CREATE TABLE IF NOT EXISTS docs (
  path    TEXT PRIMARY KEY,
  parent  TEXT NOT NULL,
  data    TEXT NOT NULL,
  ver     INTEGER NOT NULL DEFAULT 1,
  updated INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS docs_parent ON docs (parent, updated);
CREATE TABLE IF NOT EXISTS users (
  uid         TEXT PRIMARY KEY,
  secret_hash TEXT NOT NULL,
  created     INTEGER NOT NULL
);
