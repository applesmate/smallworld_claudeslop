// Who is calling? A signed-in account (x-session token) or an anonymous browser (x-uid + x-secret).
import { SEG } from './http.js';
import { sha256Hex } from './crypto.js';

export const ACCOUNT_PREFIX = 'acc_';

export async function identify(env, request) {
  const token = request.headers.get('x-session');
  if (token) {
    if (token.length < 32 || token.length > 128) return null;
    const row = await env.DB.prepare('SELECT uid FROM sessions WHERE token_hash = ?').bind(await sha256Hex(token)).first();
    return row ? { uid: row.uid, account: true } : null;
  }
  const uid = request.headers.get('x-uid') || '';
  const secret = request.headers.get('x-secret') || '';
  // Anonymous ids may never look like account ids.
  if (!SEG.test(uid) || uid.startsWith(ACCOUNT_PREFIX) || secret.length < 24 || secret.length > 128) return null;
  const hash = await sha256Hex(secret);
  let row = await env.DB.prepare('SELECT secret_hash FROM users WHERE uid = ?').bind(uid).first();
  if (!row) {
    await env.DB.prepare('INSERT INTO users (uid, secret_hash, created) VALUES (?, ?, ?) ON CONFLICT(uid) DO NOTHING').bind(uid, hash, Date.now()).run();
    row = await env.DB.prepare('SELECT secret_hash FROM users WHERE uid = ?').bind(uid).first();
  }
  return row && row.secret_hash === hash ? { uid, account: false } : null;
}
