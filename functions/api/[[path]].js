// Crowded Realms room & profile service — Cloudflare Pages Function backed by D1 (binding: DB)
// Routes: GET /api/health · GET|PUT|DELETE /api/doc?path=… · GET /api/list?path=rooms/CODE/seats
const SEG = /^[A-Za-z0-9_-]{1,80}$/;
const MAX_BODY = 300000;
const ROOM_TTL = 30 * 24 * 3600 * 1000; // rooms idle for 30 days are cleaned up

function classify(path) {
  const s = path.split('/');
  if (!s.every((x) => SEG.test(x))) return null;
  if (s.length === 2 && s[0] === 'rooms') return { kind: 'room', parent: 'rooms' };
  if (s.length === 2 && s[0] === 'profiles') return { kind: 'profile', owner: s[1], parent: 'profiles' };
  if (s.length === 4 && s[0] === 'rooms' && s[2] === 'seats') return { kind: 'seat', owner: s[3], parent: s.slice(0, 3).join('/'), room: 'rooms/' + s[1] };
  return null;
}
const json = (o, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function sha256(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// A browser identifies itself with a random id + secret kept in its localStorage.
// The first write registers the pair; later writes must present the same secret.
async function auth(env, req) {
  const uid = req.headers.get('x-uid') || '';
  const secret = req.headers.get('x-secret') || '';
  if (!SEG.test(uid) || secret.length < 24 || secret.length > 128) return null;
  const h = await sha256(secret);
  let row = await env.DB.prepare('SELECT secret_hash FROM users WHERE uid = ?').bind(uid).first();
  if (!row) {
    await env.DB.prepare('INSERT INTO users (uid, secret_hash, created) VALUES (?, ?, ?) ON CONFLICT(uid) DO NOTHING').bind(uid, h, Date.now()).run();
    row = await env.DB.prepare('SELECT secret_hash FROM users WHERE uid = ?').bind(uid).first();
  }
  return row && row.secret_hash === h ? uid : null;
}
function roomMembers(data) {
  const m = new Set();
  if (data && typeof data.host === 'string') m.add(data.host);
  try {
    const st = typeof data.state === 'string' && data.state ? JSON.parse(data.state) : null;
    if (st && Array.isArray(st.players)) for (const p of st.players) if (p && !p.bot && typeof p.uid === 'string') m.add(p.uid);
  } catch (e) {}
  return m;
}

// Tables are created automatically on first use, so no separate setup step is needed.
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS docs (path TEXT PRIMARY KEY, parent TEXT NOT NULL, data TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, updated INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS docs_parent ON docs (parent, updated)',
  'CREATE TABLE IF NOT EXISTS users (uid TEXT PRIMARY KEY, secret_hash TEXT NOT NULL, created INTEGER NOT NULL)',
];
let ready = null;
function ensureSchema(env) {
  if (!ready) ready = (async () => { for (const sql of SCHEMA) await env.DB.prepare(sql).run(); })().catch((e) => { ready = null; throw e; });
  return ready;
}

export async function onRequest({ request, env, params }) {
  const url = new URL(request.url);
  const route = [].concat(params.path || []).join('/');
  if (!env.DB) return json({ error: 'No D1 database is bound as "DB". Add the binding in the Pages project settings, then redeploy.' }, 500);
  try {
    await ensureSchema(env);
    if (route === 'health') return json({ ok: true });

    if (route === 'list') {
      if (request.method !== 'GET') return json({ error: 'Method not allowed' }, 405);
      const path = url.searchParams.get('path') || '';
      const s = path.split('/');
      if (!(s.length === 3 && s[0] === 'rooms' && s[2] === 'seats' && SEG.test(s[1]))) return json({ error: 'Bad path' }, 400);
      const { results } = await env.DB.prepare('SELECT path, data FROM docs WHERE parent = ? ORDER BY updated LIMIT 50').bind(path).all();
      return json({ items: (results || []).map((r) => ({ id: r.path.split('/').pop(), data: JSON.parse(r.data) })) });
    }

    if (route !== 'doc') return json({ error: 'Not found' }, 404);
    const path = url.searchParams.get('path') || '';
    const c = classify(path);
    if (!c) return json({ error: 'Bad path' }, 400);

    if (request.method === 'GET') {
      const row = await env.DB.prepare('SELECT data, ver FROM docs WHERE path = ?').bind(path).first();
      if (!row) return json({ ver: 0, data: null });
      const since = url.searchParams.get('since');
      if (since !== null && Number(since) === row.ver) return json({ ver: row.ver, same: true });
      return json({ ver: row.ver, data: JSON.parse(row.data) });
    }

    const uid = await auth(env, request);
    if (!uid) return json({ error: 'This browser is not recognised — reload the page' }, 401);
    if (c.owner && c.owner !== uid) return json({ error: 'You can only change your own ' + c.kind }, 403);

    if (request.method === 'PUT') {
      const body = await request.text();
      if (body.length > MAX_BODY) return json({ error: 'Too large' }, 413);
      let d;
      try { d = JSON.parse(body); } catch (e) { return json({ error: 'Bad JSON' }, 400); }
      if (!d || typeof d !== 'object' || Array.isArray(d)) return json({ error: 'Bad data' }, 400);

      if (c.kind === 'room') {
        const cur = await env.DB.prepare('SELECT data FROM docs WHERE path = ?').bind(path).first();
        if (cur) {
          const members = roomMembers(JSON.parse(cur.data));
          if (!members.has(uid)) return json({ error: 'Only players in this room can change it' }, 403);
          if (JSON.parse(cur.data).host !== d.host) return json({ error: 'The host cannot be changed' }, 403);
        } else {
          if (d.host !== uid) return json({ error: 'A new room must be hosted by you' }, 403);
          await env.DB.prepare("DELETE FROM docs WHERE (parent = 'rooms' OR parent LIKE 'rooms/%') AND updated < ?").bind(Date.now() - ROOM_TTL).run();
        }
      }
      if (c.kind === 'seat') {
        const room = await env.DB.prepare('SELECT 1 AS x FROM docs WHERE path = ?').bind(c.room).first();
        if (!room) return json({ error: 'No such room' }, 404);
      }
      await env.DB.prepare(
        'INSERT INTO docs (path, parent, data, ver, updated) VALUES (?, ?, ?, 1, ?) ' +
        'ON CONFLICT(path) DO UPDATE SET data = excluded.data, ver = docs.ver + 1, updated = excluded.updated'
      ).bind(path, c.parent, body, Date.now()).run();
      const row = await env.DB.prepare('SELECT ver FROM docs WHERE path = ?').bind(path).first();
      return json({ ok: true, ver: row.ver });
    }

    if (request.method === 'DELETE') {
      if (c.kind !== 'seat') return json({ error: 'Only seats can be removed' }, 403);
      await env.DB.prepare('DELETE FROM docs WHERE path = ?').bind(path).run();
      return json({ ok: true });
    }
    return json({ error: 'Method not allowed' }, 405);
  } catch (e) {
    return json({ error: 'Server error' }, 500);
  }
}
