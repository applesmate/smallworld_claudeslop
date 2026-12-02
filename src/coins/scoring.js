// End-of-turn income: one coin per region held by any of your races, plus race and power bonuses.
import { RACE } from '../races/index.js';
import { POWER } from '../powers/index.js';
import { currentPlayer, regionsOf, addLog } from '../core/queries.js';
import { getMap } from '../land/mapCache.js';
import { earnsNothing } from '../core/abilities.js';

export const STARTING_COINS = 5;

/**
 * Works out this turn's income for the current player.
 * With apply=true the coins are added and one-off bonuses are used up.
 */
export function scoreTurn(g, apply = false) {
  const p = currentPlayer(g), map = getMap(g);
  let base = 0;
  const parts = [];
  for (const combo of Object.values(g.combos).filter((c) => c.owner === g.cur)) {
    const regions = regionsOf(g, combo.id).filter((r) => !earnsNothing(g.regions[r]));
    base += regions.length;
    const ctx = { g, combo, map };
    const race = RACE[combo.race], power = POWER[combo.power];
    if (race.score && (!combo.dec || race.scoresInDecline)) parts.push(...race.score(ctx, regions, { apply }));
    if (power.score && !combo.dec) parts.push(...power.score(ctx, regions, { apply }));
  }
  const bonuses = parts.filter(([, n]) => n > 0);
  const total = base + bonuses.reduce((s, [, n]) => s + n, 0);
  if (apply) {
    p.coins += total;
    p.earned = (p.earned || 0) + total;
    addLog(g, `${p.name} scores ${total} (${base} regions${bonuses.map(([label, n]) => `, +${n} ${label}`).join('')}).`);
  }
  return { base, parts: bonuses, total };
}
