// Creating a new game.
import { TURNS_BY_PLAYERS, PLAYER_COLORS } from './constants.js';
import { mulberry32 } from './random.js';
import { newRegion } from './regions.js';
import { addLog } from './queries.js';
import { beginTurn } from './turnFlow.js';
import { getMap } from '../land/mapCache.js';
import { setUpMarket } from '../coins/market.js';
import { STARTING_COINS } from '../coins/scoring.js';

/**
 * @param players [{ uid, name, bot: null | 'easy' | 'medium' | 'hard' }]
 * @param seed    integer map / deck seed
 */
export function newGame(players, seed) {
  const playerCount = players.length;
  const g = {
    v: 1, seed, playerCount, turn: 1, maxTurns: TURNS_BY_PLAYERS[playerCount], cur: 0, phase: 'pick', over: false,
    players: players.map((p, i) => ({
      uid: p.uid, name: p.name, bot: p.bot || null, color: PLAYER_COLORS[i],
      coins: STARTING_COINS, active: null, declined: [], conquered: 0, earned: 0,
    })),
    regions: [], combos: {}, nextComboId: 1, raceDeck: [], powerDeck: [], market: [],
    turnState: {}, peace: {}, log: [], lastRoll: null,
  };
  g.regions = getMap(g).lostTribe.map((t) => newRegion(t));
  setUpMarket(g, mulberry32(seed + 101));
  addLog(g, `A new age begins: ${playerCount} rulers, ${g.maxTurns} turns.`);
  beginTurn(g);
  return g;
}
