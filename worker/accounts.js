// Username + password accounts so players can keep their XP across browsers and devices.
import { json, readJson, HttpError } from './http.js';
import { randomHex, sha256Hex, hashPassword, sameHex, PBKDF2_ITERATIONS } from './crypto.js';
import { identify, ACCOUNT_PREFIX } from './auth.js';
import { reservedAccounts, isConfigured } from './reserved.js';

const USERNAME = /^[A-Za-z0-9_-]{3,18}$/;
const MAX_FAILED = 8;
const LOCK_MS = 15 * 60 * 1000;

const parsePerks = (text) => { try { const p = JSON.parse(text || '{}'); return p && typeof p === 'object' ? p : {}; } catch (e) { return {}; } };
const accountView = (row) => ({ uid: row.uid, username: row.username, perks: parsePerks(row.perks) });

function checkPassword(password) {
  if (typeof password !== 'string' || password.length < 8) throw new HttpError(400, 'Passwords need at least 8 characters');
  if (password.length > 128) throw new HttpError(400, 'That password is too long');
}
function checkUsername(username) {
  if (typeof username !== 'string' || !USERNAME.test(username)) throw new HttpError(400, 'Names are 3–18 letters, numbers, - or _');
}

async function newSession(env, uid) {
  const token = randomHex(32);
  await env.DB.prepare('INSERT INTO sessions (token_hash, uid, created) VALUES (?, ?, ?)').bind(await sha256Hex(token), uid, Date.now()).run();
  return token;
}

/** Copies an anonymous browser's XP profile into a new account, so earlier progress isn't lost. */
async function importDeviceProfile(env, request, uid) {
  const device = await identify(env, request); // reads headers only
  if (!device || device.account) return;
  const doc = await env.DB.prepare('SELECT data FROM docs WHERE path = ?').bind('profiles/' + device.uid).first();
  if (!doc) return;
  await env.DB.prepare('INSERT INTO docs (path, parent, data, ver, updated) VALUES (?, ?, ?, 1, ?) ON CONFLICT(path) DO NOTHING')
    .bind('profiles/' + uid, 'profiles', doc.data, Date.now()).run();
}

async function createAccount(env, username, password, perks = {}, fixed = null) {
  const uid = ACCOUNT_PREFIX + randomHex(10);
  const salt = fixed ? fixed.salt : randomHex(16);
  const iterations = fixed ? fixed.iterations : PBKDF2_ITERATIONS;
  const hash = fixed ? fixed.hash : await hashPassword(password, salt, iterations);
  await env.DB.prepare('INSERT INTO accounts (uid, ukey, username, pass_hash, salt, iterations, perks, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(uid, username.toLowerCase(), username, hash, salt, iterations, JSON.stringify(perks), Date.now()).run();
  return env.DB.prepare('SELECT * FROM accounts WHERE uid = ?').bind(uid).first();
}

async function register(env, request) {
  const { data } = await readJson(request, 4000);
  checkUsername(data.username);
  checkPassword(data.password);
  const key = data.username.toLowerCase();
  if (reservedAccounts(env)[key]) throw new HttpError(409, 'That name is reserved');
  if (await env.DB.prepare('SELECT 1 AS x FROM accounts WHERE ukey = ?').bind(key).first()) throw new HttpError(409, 'That name is taken');
  const row = await createAccount(env, data.username, data.password);
  await importDeviceProfile(env, request, row.uid);
  return json({ ...accountView(row), token: await newSession(env, row.uid) });
}

async function login(env, request) {
  const { data } = await readJson(request, 4000);
  if (typeof data.username !== 'string' || typeof data.password !== 'string') throw new HttpError(400, 'Enter your name and password');
  const key = data.username.toLowerCase();
  let row = await env.DB.prepare('SELECT * FROM accounts WHERE ukey = ?').bind(key).first();
  const reserved = reservedAccounts(env)[key];
  if (!row && reserved) {
    // First sign-in to a reserved account creates it from the stored hash.
    if (!isConfigured(reserved)) throw new HttpError(401, 'Wrong name or password');
    const attempt = await hashPassword(data.password, reserved.salt, reserved.iterations || PBKDF2_ITERATIONS);
    if (!sameHex(attempt, reserved.hash)) throw new HttpError(401, 'Wrong name or password');
    row = await createAccount(env, reserved.username, null, reserved.perks || {}, reserved);
  }
  if (!row) throw new HttpError(401, 'Wrong name or password');
  if (row.locked_until > Date.now()) throw new HttpError(429, 'Too many wrong passwords — try again in a few minutes');
  const attempt = await hashPassword(data.password, row.salt, row.iterations);
  if (!sameHex(attempt, row.pass_hash)) {
    const failed = row.failed + 1;
    await env.DB.prepare('UPDATE accounts SET failed = ?, locked_until = ? WHERE uid = ?')
      .bind(failed >= MAX_FAILED ? 0 : failed, failed >= MAX_FAILED ? Date.now() + LOCK_MS : 0, row.uid).run();
    throw new HttpError(401, 'Wrong name or password');
  }
  if (row.failed) await env.DB.prepare('UPDATE accounts SET failed = 0 WHERE uid = ?').bind(row.uid).run();
  if (reserved && reserved.perks) {
    // Keep reserved perks in step with the server's configuration.
    await env.DB.prepare('UPDATE accounts SET perks = ? WHERE uid = ?').bind(JSON.stringify(reserved.perks), row.uid).run();
    row.perks = JSON.stringify(reserved.perks);
  }
  return json({ ...accountView(row), token: await newSession(env, row.uid) });
}

async function signedIn(env, request) {
  const who = await identify(env, request);
  if (!who || !who.account) throw new HttpError(401, 'Not signed in');
  return env.DB.prepare('SELECT * FROM accounts WHERE uid = ?').bind(who.uid).first();
}

async function changePassword(env, request) {
  const row = await signedIn(env, request);
  const { data } = await readJson(request, 4000);
  checkPassword(data.next);
  const attempt = await hashPassword(String(data.current || ''), row.salt, row.iterations);
  if (!sameHex(attempt, row.pass_hash)) throw new HttpError(401, 'Your current password is wrong');
  const salt = randomHex(16);
  await env.DB.prepare('UPDATE accounts SET pass_hash = ?, salt = ?, iterations = ? WHERE uid = ?')
    .bind(await hashPassword(data.next, salt), salt, PBKDF2_ITERATIONS, row.uid).run();
  // Sign out everywhere else.
  const token = request.headers.get('x-session');
  await env.DB.prepare('DELETE FROM sessions WHERE uid = ? AND token_hash <> ?').bind(row.uid, await sha256Hex(token)).run();
  return json({ ok: true });
}

async function logout(env, request) {
  const token = request.headers.get('x-session');
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256Hex(token)).run();
  return json({ ok: true });
}

/** Public facts about players, for name colours and titles: never passwords or sessions. */
async function publicInfo(env, url) {
  const uids = (url.searchParams.get('uids') || '').split(',').filter((u) => u.startsWith(ACCOUNT_PREFIX)).slice(0, 12);
  const out = {};
  for (const uid of uids) {
    const row = await env.DB.prepare('SELECT uid, username, perks FROM accounts WHERE uid = ?').bind(uid).first();
    if (row) out[uid] = accountView(row);
  }
  return json({ accounts: out });
}

export async function handleAccount(env, request, url, action) {
  const method = request.method;
  if (action === 'register' && method === 'POST') return register(env, request);
  if (action === 'login' && method === 'POST') return login(env, request);
  if (action === 'logout' && method === 'POST') return logout(env, request);
  if (action === 'password' && method === 'POST') return changePassword(env, request);
  if (action === 'me' && method === 'GET') return json(accountView(await signedIn(env, request)));
  if (action === 'public' && method === 'GET') return publicInfo(env, url);
  throw new HttpError(404, 'Not found');
}
