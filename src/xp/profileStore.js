// Where XP records live: this browser (local games, by player name) or the room service (online, by player id).
import { cleanRecord, addGame } from './records.js';
import { xpFor } from './xp.js';

const LOCAL_KEY = 'cr_xp';
const storage = {
  read() { try { const o = JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } },
  write(all) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(all)); } catch (e) { /* storage may be unavailable */ } },
};
const keyFor = (name) => String(name || '').trim().toLowerCase();

export const localRecord = (name) => cleanRecord(storage.read()[keyFor(name)]);

/** Top local players on this device. */
export function localLeaderboard(limit = 5) {
  return Object.entries(storage.read())
    .map(([key, data]) => { const r = cleanRecord(data); return { name: r.name || key, record: r }; })
    .filter((x) => x.record.games)
    .sort((a, b) => b.record.xp - a.record.xp)
    .slice(0, limit);
}

/** Credits every human player of a finished local game. */
export function awardLocalGame(g, gameId) {
  const all = storage.read();
  g.players.forEach((p, i) => {
    if (p.bot) return;
    const key = keyFor(p.name);
    all[key] = { ...addGame(cleanRecord(all[key]), xpFor(g, i), p.coins, gameId), name: p.name.trim() };
  });
  storage.write(all);
}

export async function fetchRemoteRecord(db, uid) {
  const doc = await db.doc('profiles/' + uid).get();
  return cleanRecord(doc);
}

/**
 * Credits a signed-in player for a finished game. Online they are found by id; on a shared
 * screen pass `seat` (the seat they played). Returns their updated record.
 */
export async function awardRemoteGame(db, uid, g, gameId, seat = null) {
  const i = seat != null ? seat : g.players.findIndex((p) => p.uid === uid && !p.bot);
  if (i < 0 || !g.players[i] || g.players[i].bot) return null;
  const ref = db.doc('profiles/' + uid);
  const record = cleanRecord(await ref.get());
  if (!record.seen.includes(gameId)) {
    addGame(record, xpFor(g, i), g.players[i].coins, gameId);
    await ref.set(record);
  }
  return record;
}
