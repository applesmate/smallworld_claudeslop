// Everything a player does on their turn: conquest, redeployment and going into decline.
//
// Every action takes the game state `g`, changes it in place and returns `true`, or a
// short message explaining why it isn't allowed. Callers work on a copy of the state
// (see app/useGame.js), so a refused action leaves nothing half-done.
import { RACE } from '../races/index.js';
import { POWER } from '../powers/index.js';
import { TERRAINS } from '../land/terrain.js';
import { getMap } from '../land/mapCache.js';
import { rollDie } from '../core/random.js';
import { clearRegion } from '../core/regions.js';
import { currentPlayer, regionsOf, forceId, tokensOf, isWater, addLog, gatherTroops } from '../core/queries.js';
import { activeAbilities, hasAbility, specialActions, markerDefense, immunityOf, markersClearedOnDecline, holderDefense } from '../core/abilities.js';
import { enterMainPhase, nextPlayer } from '../core/turnFlow.js';
import { hireFromMarket, returnToDecks } from '../coins/market.js';
import { scoreTurn } from '../coins/scoring.js';

/* ------------------------------------------------------------------ context */

/** Everything a race or power hook needs, bound to one combo. */
export function contextFor(g, combo) {
  return {
    g, combo, map: getMap(g),
    costOf: (r) => costOf(g, combo.id, r),
    canReach: (r) => canReach(g, combo.id, r),
    take: (r, tokens) => takeRegion(g, combo.id, r, tokens),
    regions: () => regionsOf(g, combo.id),
    tokens: () => tokensOf(g, combo.id),
    maxTokens: () => RACE[combo.race].maxTokens,
    raceName: (c) => RACE[c.race].name,
    roll: rollDie,
    log: (m) => addLog(g, m),
  };
}
const runHook = (g, combo, hook, ...args) => {
  for (const ability of activeAbilities(combo)) if (ability[hook]) ability[hook](contextFor(g, combo), ...args);
};

export const isConquering = (g) => (g.phase === 'conquer' || g.phase === 'declineConquest') && !g.turnState.final;
export const isRedeploying = (g) => g.phase === 'redeploy' || g.phase === 'declineRedeploy';

/* ------------------------------------------------------------- starting out */

/** Hire a race-and-power pair from the market; conquest starts straight away. */
export function pick(g, index) {
  if (g.phase !== 'pick') return 'Not now';
  const combo = hireFromMarket(g, index);
  if (typeof combo === 'string') return combo;
  g.phase = 'conquer';
  runHook(g, combo, 'onConquestStart');
  return true;
}

/** Ready troops: all but one token per region return to hand, then conquest begins. */
export function startConquest(g) {
  if (g.phase !== 'start') return 'Not now';
  const combo = g.combos[currentPlayer(g).active];
  gatherTroops(g, combo);
  runHook(g, combo, 'onConquestStart');
  g.phase = 'conquer';
  return true;
}

/** Before conquering, a player may empty any of their active race's regions. */
export function abandon(g, r) {
  if (g.phase !== 'start') return 'You can only abandon regions at the start of your turn';
  const combo = g.combos[currentPlayer(g).active], region = g.regions[r];
  if (!combo || region.owner !== combo.id) return 'Not one of your active regions';
  combo.hand += region.tokens;
  clearRegion(region);
  addLog(g, `${currentPlayer(g).name} abandons ${getMap(g).names[r]}.`);
  return true;
}

/* ----------------------------------------------------------------- conquest */

/** Can this combo reach region r? Edge rule for a first conquest, adjacency afterwards. */
export function canReach(g, comboId, r) {
  const combo = g.combos[comboId], map = getMap(g);
  if (hasAbility(combo, 'reachesAnywhere')) return true;
  const own = regionsOf(g, comboId);
  if (!own.length) {
    if (hasAbility(combo, 'entersAnywhere')) return true;
    return map.edge[r] || map.adj[r].some((a) => map.edge[a] && isWater(g, a));
  }
  if (map.adj[r].some((a) => g.regions[a].owner === comboId)) return true;
  const ctx = contextFor(g, combo);
  return activeAbilities(combo).some((a) => a.extraReach && a.extraReach(ctx, r));
}

/**
 * Tokens needed to conquer region r: 2, plus 1 per defending token, mountain, lost tribe
 * and defensive marker, minus race/power discounts (never below 1).
 * Returns { ok, cost, mods } or { ok: false, why }.
 */
export function costOf(g, comboId, r) {
  const combo = g.combos[comboId];
  if (!combo) return { ok: false, why: 'No race' };
  const region = g.regions[r], map = getMap(g);
  if (region.owner === comboId) return { ok: false, why: 'Already yours' };
  if (region.owner) {
    const defender = g.combos[region.owner];
    if (defender.owner === combo.owner && !(!combo.dec && defender.dec)) return { ok: false, why: 'Held by your own race' };
    if (!defender.dec && g.peace[defender.owner] === combo.owner) return { ok: false, why: 'Peace treaty with ' + g.players[defender.owner].name };
  }
  if (isWater(g, r) && !hasAbility(combo, 'conquersWater')) return { ok: false, why: 'Water cannot be conquered' };
  const immune = immunityOf(region);
  if (immune) return { ok: false, why: immune.blockedBy || 'Immune' };
  if (!canReach(g, comboId, r)) return { ok: false, why: regionsOf(g, comboId).length ? 'Not adjacent to your regions' : 'First conquest must be on the map edge' };

  let cost = 2 + (region.owner ? region.tokens + holderDefense(g.combos[region.owner]) : 0) + region.lostTribe + TERRAINS[map.terrain[r]].defense + markerDefense(region);
  const mods = [];
  const ctx = contextFor(g, combo);
  for (const ability of activeAbilities(combo)) {
    const discount = ability.conquestDiscount ? ability.conquestDiscount(ctx, r) : 0;
    if (discount) { cost -= discount; mods.push(ability.name); }
  }
  return { ok: true, cost: Math.max(1, cost), mods };
}

/** Tokens actually needed from hand, after any pending Berserk roll. */
export function tokensNeeded(g, r) {
  const k = costOf(g, forceId(g), r);
  if (!k.ok) return null;
  return g.turnState.dieBonus != null ? Math.max(1, k.cost - g.turnState.dieBonus) : k.cost;
}

/** The defender loses one token (Elves none); the rest return to them for redeployment. */
function defeat(g, defenderId, tokens) {
  const defender = g.combos[defenderId];
  g.turnState.attacked[defender.owner] = 1;
  if (defender.dec) return; // tokens of a race in decline are simply removed
  const lost = RACE[defender.race].tokensLostWhenDefeated ?? 1;
  defender.hand += Math.max(0, tokens - lost);
  g.turnState.pendingDefenders[defenderId] = 1;
}

/** Moves `tokens` from hand into region r, displacing whoever was there. */
export function takeRegion(g, comboId, r, tokens) {
  const combo = g.combos[comboId], region = g.regions[r];
  const wasOccupied = !!(region.owner || region.lostTribe);
  const hadLostTribe = region.lostTribe > 0;
  const previous = region.owner ? g.combos[region.owner] : null;
  if (region.owner) defeat(g, region.owner, region.tokens);
  clearRegion(region);
  region.lostTribe = 0;
  region.owner = comboId;
  region.tokens = tokens;
  combo.hand -= tokens;
  runHook(g, combo, 'onRegionTaken', r, { previous, hadLostTribe });
  g.turnState.conquered.push(r);
  if (wasOccupied) g.turnState.nonEmpty++;
  g.players[combo.owner].conquered = (g.players[combo.owner].conquered || 0) + 1;
  addLog(g, `${g.players[combo.owner].name}'s ${RACE[combo.race].name} take ${getMap(g).names[r]}${previous ? ` from ${g.players[previous.owner].name}'s ${RACE[previous.race].name}` : ''} with ${tokens}.`);
}

/** Conquer region r with tokens from hand. Returns 'NEED' if the hand is too small. */
export function conquer(g, r) {
  if (!isConquering(g)) return 'Not now';
  const id = forceId(g), combo = g.combos[id], k = costOf(g, id, r);
  if (!k.ok) return k.why;
  const need = tokensNeeded(g, r);
  if (combo.hand < need) return 'NEED';
  takeRegion(g, id, r, need);
  g.turnState.dieBonus = null;
  return true;
}

/** One last attempt with the reinforcement die. Ends conquest either way. */
export function finalConquest(g, r) {
  if (!isConquering(g)) return 'Not now';
  const id = forceId(g), combo = g.combos[id];
  if (hasAbility(combo, 'noFinalConquest')) return 'Berserkers already use the die before each conquest';
  const k = costOf(g, id, r);
  if (!k.ok) return k.why;
  if (combo.hand < 1) return 'No tokens left in hand';
  if (combo.hand >= k.cost) return conquer(g, r);
  const roll = rollDie();
  g.turnState.final = 1;
  g.lastRoll = { roll, who: g.cur };
  if (combo.hand + roll >= k.cost) {
    addLog(g, `Reinforcements! ${currentPlayer(g).name} rolls ${roll}.`);
    takeRegion(g, id, r, combo.hand);
  } else addLog(g, `${currentPlayer(g).name} rolls ${roll} — not enough for ${getMap(g).names[r]}.`);
  return finishConquest(g);
}

/** Highlights for the map: region -> tokens needed (or 1 for special target actions). */
export function targets(g, actionId = null) {
  const map = getMap(g), out = {};
  if (!g || g.over) return out;
  for (let r = 0; r < map.n; r++) {
    if (actionId) { if (specialActionValid(g, actionId, r) === true) out[r] = 1; }
    else if (isConquering(g) && forceId(g) && costOf(g, forceId(g), r).ok) out[r] = tokensNeeded(g, r);
  }
  return out;
}

/* --------------------------------------------------- race & power actions */

const actionPhase = (g) => (g.phase === 'conquer' && !g.turnState.final ? 'conquer' : g.phase === 'redeploy' ? 'redeploy' : null);

/** Special actions on offer right now, with availability resolved. */
export function availableSpecialActions(g) {
  const phase = actionPhase(g), combo = g.combos[forceId(g)];
  if (!phase || !combo) return [];
  const ctx = contextFor(g, combo);
  return specialActions(combo, phase).map(({ action, source }) => ({
    ...action, source: source.id, ctx,
    availability: action.available ? action.available(ctx) : true,
  }));
}

function findSpecial(g, id) {
  const phase = actionPhase(g), combo = g.combos[forceId(g)];
  if (!phase || !combo) return null;
  const found = specialActions(combo, phase).find((x) => x.action.id === id);
  return found ? { action: found.action, ctx: contextFor(g, combo) } : null;
}

export function specialActionValid(g, id, arg) {
  const found = findSpecial(g, id);
  if (!found) return 'Not available';
  const { action, ctx } = found;
  const available = action.available ? action.available(ctx) : true;
  if (available !== true) return available || 'Not available';
  if ((action.kind === 'target' || action.kind === 'region') && action.valid) return action.valid(ctx, arg);
  return true;
}

/** Run a race or power action such as 'dragon', 'sorcery', 'berserk', 'camp-add', 'fortify', 'hero', 'diplomat'. */
export function runSpecialAction(g, id, arg) {
  const ok = specialActionValid(g, id, arg);
  if (ok !== true) return ok;
  const { action, ctx } = findSpecial(g, id);
  return action.run(ctx, arg);
}

export const isRandomAction = (g, id) => !!(findSpecial(g, id) && findSpecial(g, id).action.random);

/* ------------------------------------------------------------ redeployment */

/** Returned defender tokens are spread evenly over their remaining regions. */
function placeDefenders(g) {
  for (const id of Object.keys(g.turnState.pendingDefenders)) {
    const combo = g.combos[id];
    if (!combo) continue;
    const regions = regionsOf(g, id);
    while (combo.hand > 0 && regions.length) {
      regions.sort((a, b) => g.regions[a].tokens - g.regions[b].tokens);
      g.regions[regions[0]].tokens++;
      combo.hand--;
    }
  }
  g.turnState.pendingDefenders = {};
}

/** End of conquests: race clean-up (Amazons, Skeletons), defenders regroup, redeployment begins. */
export function finishConquest(g) {
  if (g.phase !== 'conquer' && g.phase !== 'declineConquest') return 'Not now';
  const combo = g.combos[forceId(g)];
  if (g.phase === 'conquer' && combo) runHook(g, combo, 'onConquestEnd');
  placeDefenders(g);
  g.phase = g.phase === 'declineConquest' ? 'declineRedeploy' : 'redeploy';
  return true;
}

/** Move one token between hand and region r (delta +1 or -1). */
export function adjustTokens(g, r, delta) {
  if (!isRedeploying(g)) return 'Not now';
  const id = forceId(g), combo = g.combos[id], region = g.regions[r];
  if (region.owner !== id) return 'Not your region';
  if (delta > 0) {
    if (combo.hand < 1) return 'No tokens in hand';
    region.tokens++; combo.hand--;
  } else {
    if (region.tokens <= 1) return 'Each region keeps at least one token';
    region.tokens--; combo.hand++;
  }
  return true;
}

/** Spread every token in hand over your regions, thinnest first. */
export function spreadTokens(g) {
  if (!isRedeploying(g)) return 'Not now';
  const id = forceId(g), combo = g.combos[id], regions = regionsOf(g, id);
  if (!regions.length || !combo.hand) return 'Nothing to spread';
  while (combo.hand > 0) {
    regions.sort((a, b) => g.regions[a].tokens - g.regions[b].tokens);
    g.regions[regions[0]].tokens++;
    combo.hand--;
  }
  return true;
}

const handPlaced = (g, combo) => !(combo && combo.hand > 0 && regionsOf(g, combo.id).length);

/** Finish a decline race's turn (Ghouls) and continue with the active race. */
export function endDeclineConquest(g) {
  if (g.phase === 'declineConquest') finishConquest(g);
  if (g.phase !== 'declineRedeploy') return 'Not now';
  if (!handPlaced(g, g.combos[forceId(g)])) return 'Place all your tokens first';
  enterMainPhase(g);
  return true;
}

/* ------------------------------------------------------------------ decline */

function removeCombo(g, id) {
  const combo = g.combos[id];
  for (const r of regionsOf(g, id)) clearRegion(g.regions[r]);
  returnToDecks(g, combo);
  delete g.combos[id];
  const p = g.players[combo.owner];
  p.declined = p.declined.filter((x) => x !== id);
  if (p.active === id) p.active = null;
  addLog(g, `The ${RACE[combo.race].name} of ${p.name} vanish from the land.`);
}

function sendIntoDecline(g) {
  const p = currentPlayer(g), combo = g.combos[p.active];
  // The previous race in decline leaves the board — unless the new one is a Spirit race,
  // and a Spirit race already in decline is never removed.
  if (!POWER[combo.power].spiritDecline) {
    for (const id of p.declined.slice()) if (g.combos[id] && !POWER[g.combos[id].power].spiritDecline) removeCombo(g, id);
  }
  runHook(g, combo, 'onDecline');
  const keepAll = RACE[combo.race].keepsTokensInDecline;
  const clearOnDecline = markersClearedOnDecline();
  combo.dec = true;
  for (const r of regionsOf(g, combo.id)) {
    const region = g.regions[r];
    if (!keepAll) region.tokens = 1;
    for (const f of clearOnDecline) region[f] = 0;
  }
  if (!keepAll) combo.hand = 0;
  p.declined.push(combo.id);
  p.active = null;
  addLog(g, `${p.name}'s ${RACE[combo.race].name} go into decline.`);
}

/** Go into decline instead of conquering (or, with Stout, after conquering). Ends the turn. */
export function decline(g) {
  const combo = g.combos[currentPlayer(g).active];
  if (!combo) return 'No active race';
  if (g.phase === 'redeploy' && POWER[combo.power].declineAfterConquest) {
    if (!handPlaced(g, combo)) return 'Place your tokens first';
  } else if (g.phase !== 'start') return 'You can only decline at the start of your turn';
  sendIntoDecline(g);
  return endTurn(g, { declined: true });
}

/* ----------------------------------------------------------------- end turn */

/** Score the turn and pass play to the next ruler. */
export function endTurn(g, { declined = false } = {}) {
  if (!declined) {
    if (g.phase !== 'redeploy') return 'Finish conquering first';
    if (!handPlaced(g, g.combos[currentPlayer(g).active])) return 'Place all tokens in hand first';
    const combo = g.combos[currentPlayer(g).active];
    if (combo) runHook(g, combo, 'onTurnEnd');
  }
  scoreTurn(g, true);
  nextPlayer(g);
  return true;
}
