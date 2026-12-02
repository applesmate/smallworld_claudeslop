// Read helpers and tiny mutations shared by every rules module.
import { getMap } from '../land/mapCache.js';
import { isWaterTerrain } from '../land/terrain.js';

export const currentPlayer = (g) => g.players[g.cur];

/** Indices of the regions held by a race-and-power combo. */
export function regionsOf(g, comboId) {
  const out = [];
  g.regions.forEach((region, i) => { if (region.owner === comboId) out.push(i); });
  return out;
}

/** The combo acting right now: a race in decline that still conquers, or the active race. */
export const forceId = (g) => g.turnState.force || currentPlayer(g).active;

/** Tokens a combo has on the board plus in hand. */
export function tokensOf(g, comboId) {
  const c = g.combos[comboId];
  return c.hand + regionsOf(g, comboId).reduce((sum, i) => sum + g.regions[i].tokens, 0);
}

export const isWater = (g, r) => isWaterTerrain(getMap(g).terrain[r]);

export const turnsLeft = (g) => g.maxTurns - g.turn + 1;

export function addLog(g, message) {
  g.log.push(message);
  if (g.log.length > 90) g.log.shift();
}

/** "Ready troops": every region keeps one token, the rest return to hand. */
export function gatherTroops(g, combo) {
  for (const i of regionsOf(g, combo.id)) {
    const region = g.regions[i];
    if (region.tokens > 1) {
      combo.hand += region.tokens - 1;
      region.tokens = 1;
    }
  }
}
