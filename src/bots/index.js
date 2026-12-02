// Runs one bot decision at a time, so viewers can watch bots play move by move.
import { RACE } from '../races/index.js';
import { POWER } from '../powers/index.js';
import { currentPlayer, regionsOf, forceId, turnsLeft } from '../core/queries.js';
import { hasAbility } from '../core/abilities.js';
import * as turn from '../turn/actions.js';
import { regionValue, threat, tokensNextTurn, affordableOffers } from './evaluate.js';
import easy from './easy.js';
import medium from './medium.js';
import hard from './hard.js';

export const STRATEGIES = { easy, medium, hard };
export { BOT_NAMES, BOT_LEVELS } from './names.js';

const offerTokens = (offer) => RACE[offer.race].tokens + POWER[offer.power].tokens;

/** What a strategy needs to know to decide about declining. */
function situation(g, combo) {
  return {
    g,
    tokensNext: tokensNextTurn(g, combo),
    regionCount: regionsOf(g, combo.id).length,
    turnsAfter: turnsLeft(g) - 1,
    bestOfferTokens: Math.max(...g.market.map((m, i) => (i <= currentPlayer(g).coins ? offerTokens(m) - i * 0.5 : 0))),
  };
}

function conquestMove(g, strategy) {
  const id = forceId(g), combo = g.combos[id];
  if (!combo || g.turnState.final) return turn.finishConquest(g);

  if (g.phase === 'conquer' && !combo.dec) {
    const actions = turn.availableSpecialActions(g).filter((a) => a.availability === true);
    const has = (actionId) => actions.some((a) => a.id === actionId);
    if (has('sorcery') && strategy.useSorcery()) {
      const options = Object.keys(turn.targets(g, 'sorcery')).map(Number);
      if (options.length) {
        options.sort((a, b) => regionValue(g, id, b, strategy.deepRegionValue) - regionValue(g, id, a, strategy.deepRegionValue));
        return turn.runSpecialAction(g, 'sorcery', options[0]);
      }
    }
    if (has('dragon')) {
      const candidates = Object.keys(turn.targets(g, 'dragon')).map(Number)
        .map((r) => ({ r, cost: turn.costOf(g, id, r).cost })).sort((a, b) => b.cost - a.cost);
      const r = candidates.length ? strategy.dragonTarget(candidates) : null;
      if (r != null) return turn.runSpecialAction(g, 'dragon', r);
    }
    if (has('berserk') && Object.keys(turn.targets(g)).length) return turn.runSpecialAction(g, 'berserk');
  }

  const need = turn.targets(g);
  const reachable = Object.keys(need).map(Number).map((r) => ({
    r, need: need[r], gap: need[r] - combo.hand, value: regionValue(g, id, r, strategy.deepRegionValue),
  }));
  const move = strategy.chooseConquest({
    affordable: reachable.filter((x) => x.need <= combo.hand),
    reachable,
    canFinal: combo.hand > 0 && !hasAbility(combo, 'noFinalConquest'),
    lastTurn: turnsLeft(g) === 1,
  });
  if (move.type === 'conquer') return turn.conquer(g, move.r);
  if (move.type === 'final') return turn.finalConquest(g, move.r);
  return turn.finishConquest(g);
}

function placeMarkers(g, strategy) {
  const id = forceId(g), regions = regionsOf(g, id);
  if (!regions.length) return;
  const ranked = strategy.rankRegions(regions, (r) => threat(g, id, r));
  const offered = new Set(turn.availableSpecialActions(g).map((a) => a.id));
  if (offered.has('camp-add')) {
    for (const r of regions) while (g.regions[r].enc && turn.runSpecialAction(g, 'camp-remove', r) === true);
    for (let k = 0; k < 5; k++) if (turn.runSpecialAction(g, 'camp-add', ranked[k % ranked.length]) !== true) break;
  }
  if (offered.has('fortify')) {
    const spot = ranked.find((r) => turn.specialActionValid(g, 'fortify', r) === true);
    if (spot != null) turn.runSpecialAction(g, 'fortify', spot);
  }
  if (offered.has('hero')) {
    for (const r of regions) if (g.regions[r].hero) turn.runSpecialAction(g, 'hero', r);
    ranked.filter((r) => !g.regions[r].hole && !g.regions[r].dragon).slice(0, 2).forEach((r) => turn.runSpecialAction(g, 'hero', r));
  }
  if (offered.has('diplomat')) {
    const action = turn.availableSpecialActions(g).find((a) => a.id === 'diplomat');
    const options = action.options(action.ctx);
    if (options.length) {
      // Prefer peace with whoever has the most active troops on our borders.
      const map = turn.contextFor(g, g.combos[id]).map;
      const pressure = (q) => regions.reduce((sum, r) => sum + map.adj[r].filter((a) => {
        const owner = g.regions[a].owner;
        return owner && g.combos[owner].owner === q && !g.combos[owner].dec;
      }).length, 0);
      const ordered = strategy.id === 'easy' ? options.slice().sort(() => Math.random() - 0.5) : options.slice().sort((a, b) => pressure(b) - pressure(a));
      turn.runSpecialAction(g, 'diplomat', ordered[0]);
    }
  }
}

function redeployMove(g, strategy) {
  const id = forceId(g), combo = g.combos[id];
  if (regionsOf(g, id).length) {
    turn.spreadTokens(g);
    if (g.phase === 'redeploy' && !combo.dec) placeMarkers(g, strategy);
  }
  if (g.phase === 'declineRedeploy') return turn.endDeclineConquest(g);
  if (combo && !combo.dec && POWER[combo.power].declineAfterConquest && turnsLeft(g) > 1
      && strategy.declineAfterConquest(situation(g, combo))) {
    const res = turn.decline(g);
    if (res === true) return res;
  }
  if (combo && combo.hand > 0 && regionsOf(g, id).length) turn.spreadTokens(g);
  return turn.endTurn(g);
}

/** Plays one decision for the current player if they are a bot. Returns true if something happened. */
export function botStep(g) {
  if (!g || g.over) return false;
  const p = currentPlayer(g), strategy = STRATEGIES[p.bot];
  if (!strategy) return false;
  let res;
  switch (g.phase) {
    case 'pick': {
      const affordable = affordableOffers(g);
      res = turn.pick(g, strategy.pickOffer({ g, affordable, offerTokens }));
      if (res !== true) res = turn.pick(g, 0);
      break;
    }
    case 'start': {
      const combo = g.combos[p.active];
      const declineNow = turnsLeft(g) > 1 && strategy.shouldDecline(situation(g, combo));
      res = declineNow ? turn.decline(g) : turn.startConquest(g);
      if (res !== true) res = turn.startConquest(g);
      break;
    }
    case 'conquer':
    case 'declineConquest':
      res = conquestMove(g, strategy);
      if (res !== true) res = g.phase === 'declineConquest' ? turn.endDeclineConquest(g) : turn.finishConquest(g);
      break;
    case 'redeploy':
    case 'declineRedeploy':
      res = redeployMove(g, strategy);
      if (res !== true) { turn.spreadTokens(g); res = g.phase === 'declineRedeploy' ? turn.endDeclineConquest(g) : turn.endTurn(g); }
      break;
    default:
      res = false;
  }
  return res === true;
}

