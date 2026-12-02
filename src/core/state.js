// Creating a new game.
import { TURNS_BY_PLAYERS, PLAYER_COLORS } from './constants.js';
import { mulberry32 } from './random.js';
import { newRegion } from './regions.js';
import { addLog } from './queries.js';
import { beginTurn } from './turnFlow.js';
import { getMap } from '../land/mapCache.js';
import { STANDARD_MAP_SEEDS, MAP_STYLES } from '../land/mapStyles.js';
import { EXPANSION, expansionsOf } from '../expansions/index.js';
import { setUpMarket } from '../coins/market.js';
import { STARTING_COINS } from '../coins/scoring.js';

/** Keeps only options this build understands. */
export function cleanOptions(options = {}, playerCount = 2) {
  const packs = [...new Set((options.packs || []).filter((id) => EXPANSION[id]))];
  const mapStyle = MAP_STYLES[options.mapStyle] ? options.mapStyle : 'classic';
  const randomMap = !!options.randomMap;
  const mapSeed = randomMap && Number.isInteger(options.mapSeed) ? options.mapSeed : STANDARD_MAP_SEEDS[playerCount];
  return { packs, mapStyle, randomMap, mapSeed };
}

/**
 * @param players [{ uid, name, bot: null | 'easy' | 'medium' | 'hard', skin }]
 * @param seed    integer deck seed
 * @param options { packs: [expansion ids], mapStyle, randomMap, mapSeed }
 */
export function newGame(players, seed, options = {}) {
  const playerCount = players.length;
  const opts = cleanOptions(options, playerCount);
  const g = {
    v: 1, seed, playerCount, turn: 1, maxTurns: TURNS_BY_PLAYERS[playerCount], cur: 0, phase: 'pick', over: false,
    expansions: opts.packs, mapStyle: opts.mapStyle, mapSeed: opts.mapSeed, randomMap: opts.randomMap,
    players: players.map((p, i) => ({
      uid: p.uid, name: p.name, bot: p.bot || null, color: PLAYER_COLORS[i], skin: typeof p.skin === 'string' ? p.skin : 'classic',
      coins: STARTING_COINS, active: null, declined: [], conquered: 0, earned: 0,
    })),
    regions: [], combos: {}, nextComboId: 1, raceDeck: [], powerDeck: [], market: [],
    turnState: {}, peace: {}, log: [], lastRoll: null,
  };
  g.regions = getMap(g).lostTribe.map((t) => newRegion(t));
  setUpMarket(g, mulberry32(seed + 101));
  for (const pack of expansionsOf(g)) if (pack.setup) pack.setup(g);
  const extras = expansionsOf(g).map((x) => x.name);
  addLog(g, `A new age begins: ${playerCount} rulers, ${g.maxTurns} turns${extras.length ? ` · ${extras.join(', ')}` : ''}.`);
  beginTurn(g);
  return g;
}
