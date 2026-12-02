// A random (but legal) player used to fuzz the rules.
import * as turn from '../../src/turn/actions.js';
import { forceId, regionsOf } from '../../src/core/queries.js';

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

export function randomStep(g) {
  const p = g.players[g.cur];
  switch (g.phase) {
    case 'pick': {
      let i = Math.floor(Math.random() * Math.min(6, g.market.length));
      if (p.coins < i) i = 0;
      return turn.pick(g, i);
    }
    case 'start': {
      if (Math.random() < 0.2) return turn.decline(g);
      const own = regionsOf(g, p.active);
      if (own.length > 3 && Math.random() < 0.1) turn.abandon(g, own[0]);
      return turn.startConquest(g);
    }
    case 'conquer':
    case 'declineConquest': {
      for (const a of turn.availableSpecialActions(g)) {
        if (a.availability !== true || Math.random() < 0.5) continue;
        if (a.kind === 'instant') return turn.runSpecialAction(g, a.id);
        if (a.kind === 'target') {
          const options = Object.keys(turn.targets(g, a.id)).map(Number);
          if (options.length) return turn.runSpecialAction(g, a.id, pickOne(options));
        }
      }
      const need = turn.targets(g), hand = g.combos[forceId(g)].hand;
      const affordable = Object.keys(need).map(Number).filter((r) => need[r] <= hand);
      if (affordable.length && Math.random() < 0.9) return turn.conquer(g, pickOne(affordable));
      const any = Object.keys(need).map(Number);
      if (any.length && hand > 0 && g.phase === 'conquer' && Math.random() < 0.5) {
        const res = turn.finalConquest(g, any[0]);
        if (res === true || typeof res !== 'string' || !res.startsWith('Berserkers')) return res;
      }
      return turn.finishConquest(g);
    }
    case 'redeploy': {
      turn.spreadTokens(g);
      const own = regionsOf(g, forceId(g));
      for (const a of turn.availableSpecialActions(g)) {
        if (a.kind === 'region' && own.length) turn.runSpecialAction(g, a.id, pickOne(own));
        if (a.kind === 'player') { const opts = a.options(a.ctx); if (opts.length) turn.runSpecialAction(g, a.id, opts[0]); }
      }
      if (own.length) turn.adjustTokens(g, own[0], -1);
      turn.spreadTokens(g);
      const combo = g.combos[p.active];
      if (combo && combo.power === 'stout' && Math.random() < 0.3) return turn.decline(g);
      return turn.endTurn(g);
    }
    case 'declineRedeploy':
      turn.spreadTokens(g);
      return turn.endDeclineConquest(g);
    default:
      throw new Error('Unexpected phase ' + g.phase);
  }
}
