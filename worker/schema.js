// Tables are created on first use, so a fresh D1 database needs no setup step.
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, parent TEXT NOT NULL, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, updated INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS docs_parent ON docs (parent, updated)',
  'CREATE TABLE IF NOT EXISTS users (uid TEXT PRIMARY KEY, secret_hash TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS accounts (uid TEXT PRIMARY KEY, ukey TEXT NOT NULL UNIQUE, username TEXT NOT NULL, pass_hash TEXT NOT NULL, salt TEXT NOT NULL, iterations INTEGER NOT NULL, perks TEXT NOT NULL DEFAULT \'{}\', failed INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, uid TEXT NOT NULL, created INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS sessions_uid ON sessions (uid)',
];

const ready = new WeakMap(); // one setup per database binding
export function ensureSchema(env) {
  if (!ready.has(env.DB)) {
    ready.set(env.DB, (async () => { for (const sql of SCHEMA) await env.DB.prepare(sql).run(); })().catch((e) => { ready.delete(env.DB); throw e; }));
  }
  return ready.get(env.DB);
}
