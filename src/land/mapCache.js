// Maps are deterministic from (seed, player count), so they are generated once and cached.
import { generateMap } from './generateMap.js';

const cache = new Map();
/** The map a game is played on: its own map seed and style if set, otherwise its game seed. */
export function getMap(g) {
  return cachedMap(g.playerCount, g.mapSeed ?? g.seed, g.mapStyle || 'classic');
}
export function cachedMap(playerCount, seed, style = 'classic') {
  const key = `${seed}:${playerCount}:${style}`;
  if (!cache.has(key)) {
    if (cache.size > 12) cache.clear();
    cache.set(key, generateMap(playerCount, seed, style));
  }
  return cache.get(key);
}
