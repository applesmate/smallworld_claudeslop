// Expansion packs: extra races, powers, rules and map styles, unlocked by XP level.
// Each race or power file names its pack with `pack: '<id>'`; packs may also add rules:
//   setup(g)        once, when a game starts with the pack
//   onRoundEnd(g)   after every player has had a turn
import { getMap } from '../land/mapCache.js';
import { isWaterTerrain } from '../land/terrain.js';
import { addLog } from '../core/queries.js';

const uprising = {
  id: 'uprising', name: 'Rise of the Lost Tribes', level: 6,
  description: 'The lost tribes fight back: each starts with 2 tokens, and after every round they reclaim up to 2 empty regions next to them. Adds the Tribefolk and the Liberators.',
  setup(g) {
    for (const region of g.regions) if (region.lostTribe) region.lostTribe = 2;
  },
  onRoundEnd(g) {
    const map = getMap(g);
    const empty = g.regions.map((region, r) => r).filter((r) => {
      const region = g.regions[r];
      return !region.owner && !region.lostTribe && !isWaterTerrain(map.terrain[r]) && map.adj[r].some((a) => g.regions[a].lostTribe);
    });
    const reclaimed = empty.sort(() => Math.random() - 0.5).slice(0, 2);
    for (const r of reclaimed) g.regions[r].lostTribe = 1;
    if (reclaimed.length) addLog(g, `The lost tribes reclaim ${reclaimed.map((r) => map.names[r]).join(' and ')}.`);
  },
};

export const EXPANSIONS = [
  { id: 'borderlands', name: 'Borderlands', level: 3, description: 'Frontier peoples and tactics: Centaurs, Gnomes and Selkies; Vanguard, Garrisoned and Rallying.' },
  { id: 'omens', name: 'Hexes & Omens', level: 5, description: 'Dark arts and ill fortune: Witches, Wraiths and Imps; Doomed, Plundering and Graverobbing.' },
  uprising,
  { id: 'strangelands', name: 'Strange Lands', level: 7, mapStyles: ['archipelago', 'highlands', 'marshlands'], description: 'New kinds of map: Archipelago, Highlands and Marshlands.' },
];
export const EXPANSION = Object.fromEntries(EXPANSIONS.map((x) => [x.id, x]));
export const expansionsOf = (g) => (g.expansions || []).map((id) => EXPANSION[id]).filter(Boolean);
