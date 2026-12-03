// Turn sequencing: who plays, which phase they start in, and when the game ends.
import { RACE } from '../races/index.js';
import { expansionsOf } from '../expansions/index.js';
import { currentPlayer, regionsOf, gatherTroops, addLog } from './queries.js';

export function freshTurnState() {
  return {
    force: null,          // combo acting in a decline-conquest phase (Ghouls)
    conquered: [],        // regions taken this phase, in order
    nonEmpty: 0,          // occupied regions taken this phase (Orcs, Pillaging, Skeletons)
    attacked: {},         // player index -> true if attacked this turn (Diplomat)
    used: {},             // once-per-turn special actions already used
    final: 0,             // the final reinforcement roll has been made
    dieBonus: null,       // pending Berserk roll
    pendingDefenders: {}, // combos with returned tokens to place after this conquest
    diplomat: null,       // chosen peace partner
    borrowed: 0,          // tokens lent for this conquest only (Amazons, Rallying)
    counters: {},         // per-phase tallies kept by race and power hooks
  };
}

export function beginTurn(g) {
  const p = currentPlayer(g);
  delete g.peace[g.cur]; // a peace this player signed lasts until their next turn
  g.turnState = freshTurnState();
  const restless = p.declined.map((id) => g.combos[id]).find((c) => c && RACE[c.race].conquersInDecline && (c.hand > 0 || regionsOf(g, c.id).length));
  if (restless) {
    g.turnState.force = restless.id;
    gatherTroops(g, restless);
    g.phase = 'declineConquest';
    addLog(g, `${p.name}'s ${RACE[restless.race].name} stir in decline.`);
  } else enterMainPhase(g);
}

/** After any decline-race conquest, play continues with the active race (or a new pick). */
export function enterMainPhase(g) {
  Object.assign(g.turnState, { force: null, conquered: [], nonEmpty: 0, final: 0, dieBonus: null, counters: {} });
  g.phase = currentPlayer(g).active ? 'start' : 'pick';
}

export function nextPlayer(g) {
  g.cur = (g.cur + 1) % g.playerCount;
  if (g.cur === 0) {
    for (const pack of expansionsOf(g)) if (pack.onRoundEnd) pack.onRoundEnd(g);
    g.turn++;
    if (g.turn > g.maxTurns) return endGame(g);
    addLog(g, `— Turn ${g.turn} —`);
  }
  beginTurn(g);
}

export function endGame(g) {
  g.over = true;
  g.phase = 'over';
  const best = Math.max(...g.players.map((p) => p.coins));
  const winners = g.players.filter((p) => p.coins === best);
  addLog(g, `The age ends. ${winners.map((p) => p.name).join(' & ')} win${winners.length > 1 ? '' : 's'} with ${best} coins.`);
}
