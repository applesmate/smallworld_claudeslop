// Experience: what a finished game is worth, and the level ladder.
export const XP_REWARDS = { win: 100, land: 5, coin: 1 };
export const TITLES = ['Wanderer', 'Squire', 'Captain', 'Warlord', 'Marshal', 'Overlord', 'Conqueror', 'Emperor', 'Legend'];
const FIRST_LEVEL_XP = 200, LEVEL_STEP = 100;

/** XP player i earns from a finished game: a win, lands conquered and coins collected. */
export function xpFor(g, i) {
  const p = g.players[i];
  const best = Math.max(...g.players.map((q) => q.coins));
  const won = !!g.over && p.coins === best;
  const lands = p.conquered || 0, coins = p.earned || 0;
  const win = won ? XP_REWARDS.win : 0;
  return { won, lands, coins, win, landXP: lands * XP_REWARDS.land, coinXP: coins * XP_REWARDS.coin, total: win + lands * XP_REWARDS.land + coins * XP_REWARDS.coin };
}

/** Level 2 needs 200 XP; each level after needs 100 more than the last. */
export function levelOf(totalXp) {
  let xp = Math.max(0, Math.floor(Number(totalXp) || 0)), level = 1, need = FIRST_LEVEL_XP;
  while (xp >= need) { xp -= need; level++; need += LEVEL_STEP; }
  return { level, into: xp, need, title: TITLES[Math.min(level - 1, TITLES.length - 1)] };
}

/** Total XP needed to reach each of the first `count` levels. */
export function levelThresholds(count = TITLES.length) {
  const out = [];
  let total = 0;
  for (let level = 1; level <= count; level++) { out.push({ level, title: levelOf(total).title, xp: total }); total += FIRST_LEVEL_XP + LEVEL_STEP * (level - 1); }
  return out;
}
