// A player's lifetime record. Data from storage or other players is untrusted, so it is always cleaned.
const COUNTERS = ['xp', 'games', 'wins', 'lands', 'coins', 'best'];
const MAX_REMEMBERED_GAMES = 30;

export const blankRecord = () => ({ xp: 0, games: 0, wins: 0, lands: 0, coins: 0, best: 0, seen: [] });

export function cleanRecord(data) {
  const r = blankRecord();
  if (!data || typeof data !== 'object') return r;
  for (const k of COUNTERS) r[k] = Math.max(0, Math.floor(Number(data[k]) || 0));
  r.seen = Array.isArray(data.seen) ? data.seen.filter((x) => typeof x === 'string').slice(-MAX_REMEMBERED_GAMES) : [];
  if (typeof data.name === 'string') r.name = data.name.slice(0, 18);
  return r;
}

/** Adds one finished game; `gameId` makes this safe to call twice. */
export function addGame(record, xp, finalCoins, gameId) {
  if (record.seen.includes(gameId)) return record;
  record.xp += xp.total;
  record.games++;
  if (xp.won) record.wins++;
  record.lands += xp.lands;
  record.coins += xp.coins;
  record.best = Math.max(record.best, finalCoins);
  record.seen = record.seen.concat(gameId).slice(-MAX_REMEMBERED_GAMES);
  return record;
}
