// Shared judgement for bots: how good is a race pair, a region, or a border?
import { RACE } from '../races/index.js';
import { POWER } from '../powers/index.js';
import { getMap } from '../land/mapCache.js';
import { isWaterTerrain } from '../land/terrain.js';
import { currentPlayer, regionsOf, isWater, turnsLeft } from '../core/queries.js';
import { immunityOf } from '../core/abilities.js';

/** The opponent with the most coins. */
export function leader(g) {
  let best = -1, bestCoins = -1;
  g.players.forEach((p, i) => { if (i !== g.cur && p.coins > bestCoins) { bestCoins = p.coins; best = i; } });
  return best;
}

/** Extra coins per turn this combo earns for holding region r. */
export function holdBonus(g, combo, r) {
  const map = getMap(g), race = RACE[combo.race], power = POWER[combo.power];
  let v = 0;
  if (race.holdValue && (!combo.dec || race.scoresInDecline)) v += race.holdValue(map, r);
  if (!combo.dec && power.holdValue) v += power.holdValue(map, r);
  return v;
}

/** Bonus for taking an occupied region (Orcs, Pillaging, Skeletons). */
export function nonEmptyBonus(combo) {
  if (combo.dec) return 0;
  return (RACE[combo.race].rewardsNonEmptyConquest || 0) + (POWER[combo.power].rewardsNonEmptyConquest || 0);
}

/** Tokens the active race would have for conquest next turn. */
export function tokensNextTurn(g, combo) {
  return combo.hand + regionsOf(g, combo.id).reduce((s, i) => s + g.regions[i].tokens - 1, 0) + (RACE[combo.race].tokensNextTurnBonus || 0);
}

/** Strong-bot valuation of a market offer, in coins. */
export function offerValue(g, offer, index) {
  const map = getMap(g), race = RACE[offer.race], power = POWER[offer.power];
  const tokens = race.tokens + power.tokens, years = Math.min(turnsLeft(g), 4);
  const land = map.terrain.filter((t) => !isWaterTerrain(t)).length;
  const held = Math.min(land / g.playerCount, tokens / 2.4);
  const share = (fn) => map.terrain.filter((t, r) => !isWaterTerrain(t) && fn(r) > 0).length / Math.max(1, land);
  let perTurn = 0;
  if (race.holdValue) perTurn += held * share((r) => race.holdValue(map, r)) * (race.scoresInDecline ? 1.4 : 1);
  if (power.holdValue) perTurn += held * share((r) => power.holdValue(map, r));
  perTurn += held * 0.35 * ((race.rewardsNonEmptyConquest ? 1 : 0) + (power.rewardsNonEmptyConquest ? 1 : 0));
  perTurn += power.flatIncome || 0;
  const tokenValue = 0.6 * years;
  return (tokens + (race.botValue || 0) + (power.botValue || 0)) * tokenValue + perTurn * years * 0.8 + (power.oneOffIncome || 0) + offer.coins - index;
}

/** How exposed region r is to enemy attack (0 when immune). */
export function threat(g, comboId, r) {
  const map = getMap(g), region = g.regions[r];
  if (immunityOf(region)) return 0;
  let t = 0;
  for (const a of map.adj[r]) {
    if (isWater(g, a)) continue;
    const other = g.regions[a];
    if (other.owner === comboId) continue;
    if (other.owner) {
      const oc = g.combos[other.owner];
      if (oc.owner === g.cur) continue;
      t += oc.dec ? 0.6 : 2 + other.tokens * 0.3;
    } else t += other.lostTribe ? 0.8 : 0.5;
  }
  if (map.edge[r]) t += 0.4;
  return t;
}

/** Value of conquering region r; `deep` adds positional judgement used by hard bots. */
export function regionValue(g, comboId, r, deep) {
  const combo = g.combos[comboId], region = g.regions[r], map = getMap(g);
  const occupied = !!(region.owner || region.lostTribe);
  let v = 1 + holdBonus(g, combo, r) + (occupied ? nonEmptyBonus(combo) : 0);
  if (!deep || turnsLeft(g) === 1) return v;
  if (region.owner) {
    const oc = g.combos[region.owner];
    v += oc.dec ? 0.3 : 0.8;
    if (oc.owner === leader(g)) v += 0.6;
  }
  v += 0.18 * map.adj[r].filter((a) => g.regions[a].owner === comboId).length;
  v -= 0.07 * map.adj[r].filter((a) => !isWater(g, a) && g.regions[a].owner !== comboId).length;
  if (map.terrain[r] === 'mount') v += 0.25;
  return v;
}

export const affordableOffers = (g) => g.market.map((m, i) => i).filter((i) => i <= currentPlayer(g).coins);
