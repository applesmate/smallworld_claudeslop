// Small document store for rooms, seats and XP profiles, with ownership rules.
//   rooms/CODE              room + game state: written by its host and its players
//   rooms/CODE/seats/UID    one per joined player: written only by that player
//   profiles/UID            XP record: written only by its owner
import { json, readJson, HttpError, SEG } from './http.js';
import { identify } from './auth.js';

const ROOM_TTL = 30 * 24 * 3600 * 1000;

function classify(path) {
  const s = path.split('/');
  if (!s.every((x) => SEG.test(x))) return null;
  if (s.length === 2 && s[0] === 'rooms') return { kind: 'room', parent: 'rooms' };
  if (s.length === 2 && s[0] === 'profiles') return { kind: 'profile', owner: s[1], parent: 'profiles' };
  if (s.length === 4 && s[0] === 'rooms' && s[2] === 'seats') return { kind: 'seat', owner: s[3], parent: s.slice(0, 3).join('/'), room: 'rooms/' + s[1] };
  return null;
}

function roomMembers(data) {
  const members = new Set();
  if (data && typeof data.host === 'string') members.add(data.host);
  try {
    const state = typeof data.state === 'string' && data.state ? JSON.parse(data.state) : null;
    if (state && Array.isArray(state.players)) for (const p of state.players) if (p && !p.bot && typeof p.uid === 'string') members.add(p.uid);
  } catch (e) { /* no game yet */ }
  return members;
}

export async function listSeats(env, url) {
  const path = url.searchParams.get('path') || '';
  const s = path.split('/');
  if (!(s.length === 3 && s[0] === 'rooms' && s[2] === 'seats' && SEG.test(s[1]))) throw new HttpError(400, 'Bad path');
  const { results } = await env.DB.prepare('SELECT path, data FROM docs WHERE parent = ? ORDER BY updated LIMIT 50').bind(path).all();
  return json({ items: (results || []).map((r) => ({ id: r.path.split('/').pop(), data: JSON.parse(r.data) })) });
}

export async function handleDoc(env, request, url) {
  const path = url.searchParams.get('path') || '';
  const c = classify(path);
  if (!c) throw new HttpError(400, 'Bad path');

  if (request.method === 'GET') {
    const row = await env.DB.prepare('SELECT data, ver FROM docs WHERE path = ?').bind(path).first();
    if (!row) return json({ ver: 0, data: null });
    const since = url.searchParams.get('since');
    if (since !== null && Number(since) === row.ver) return json({ ver: row.ver, same: true });
    return json({ ver: row.ver, data: JSON.parse(row.data) });
  }

  const who = await identify(env, request);
  if (!who) throw new HttpError(401, 'This browser is not recognised — reload the page');
  if (c.owner && c.owner !== who.uid) throw new HttpError(403, 'You can only change your own ' + c.kind);

  if (request.method === 'PUT') {
    const { text, data } = await readJson(request);
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Bad data');
    if (c.kind === 'room') {
      const current = await env.DB.prepare('SELECT data FROM docs WHERE path = ?').bind(path).first();
      if (current) {
        const old = JSON.parse(current.data);
        if (!roomMembers(old).has(who.uid)) throw new HttpError(403, 'Only players in this room can change it');
        if (old.host !== data.host) throw new HttpError(403, 'The host cannot be changed');
      } else {
        if (data.host !== who.uid) throw new HttpError(403, 'A new room must be hosted by you');
        await env.DB.prepare("DELETE FROM docs WHERE (parent = 'rooms' OR parent LIKE 'rooms/%') AND updated < ?").bind(Date.now() - ROOM_TTL).run();
      }
    }
    if (c.kind === 'seat' && !(await env.DB.prepare('SELECT 1 AS x FROM docs WHERE path = ?').bind(c.room).first())) throw new HttpError(404, 'No such room');
    await env.DB.prepare(
      'INSERT INTO docs (path, parent, data, ver, updated) VALUES (?, ?, ?, 1, ?) ' +
      'ON CONFLICT(path) DO UPDATE SET data = excluded.data, ver = docs.ver + 1, updated = excluded.updated'
    ).bind(path, c.parent, text, Date.now()).run();
    const row = await env.DB.prepare('SELECT ver FROM docs WHERE path = ?').bind(path).first();
    return json({ ok: true, ver: row.ver });
  }

  if (request.method === 'DELETE') {
    if (c.kind !== 'seat') throw new HttpError(403, 'Only seats can be removed');
    await env.DB.prepare('DELETE FROM docs WHERE path = ?').bind(path).run();
    return json({ ok: true });
  }
  throw new HttpError(405, 'Method not allowed');
}
