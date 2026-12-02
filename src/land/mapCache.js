// Maps are deterministic from (seed, player count), so they are generated once and cached.
import { generateMap } from './generateMap.js';

const cache = new Map();
export function getMap(g) {
  const key = `${g.seed}:${g.playerCount}`;
  if (!cache.has(key)) {
    if (cache.size > 8) cache.clear();
    cache.set(key, generateMap(g.playerCount, g.seed));
  }
  return cache.get(key);
}
