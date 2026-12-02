// Registry of the 14 races. Each race lives in its own file with its data, icon and ability hooks.
//
// Optional hooks a race (or power) may define; every hook receives a context `ctx`
// ({ g, combo, map, costOf, canReach, take, regions, tokens, log, roll }):
//   onConquestStart(ctx) / onConquestEnd(ctx)   — around the conquest phase
//   onRegionTaken(ctx, region)                  — after this race takes a region
//   conquestDiscount(ctx, region) -> number     — tokens saved on a conquest
//   score(ctx, regions, { apply }) -> [[label, coins], …]
//   holdValue(map, region) -> number             — bonus coins per turn for holding a region (used by bots)
//   onRegionTaken also receives { previous, hadLostTribe }; onDecline(ctx) runs as the race declines.
//   defenseBonus: extra tokens needed to take this race's regions while active.
// Flags: tokensLostWhenDefeated, entersAnywhere, scoresInDecline, keepsTokensInDecline,
// conquersInDecline, rewardsNonEmptyConquest. Special actions go in `actions`; board markers in `markers`.
import amazons from './amazons.js';
import dwarves from './dwarves.js';
import elves from './elves.js';
import ghouls from './ghouls.js';
import giants from './giants.js';
import halflings from './halflings.js';
import humans from './humans.js';
import orcs from './orcs.js';
import ratmen from './ratmen.js';
import skeletons from './skeletons.js';
import sorcerers from './sorcerers.js';
import tritons from './tritons.js';
import trolls from './trolls.js';
import wizards from './wizards.js';
// Expansion packs (see ../expansions/index.js)
import centaurs from './centaurs.js';
import gnomes from './gnomes.js';
import selkies from './selkies.js';
import witches from './witches.js';
import wraiths from './wraiths.js';
import imps from './imps.js';
import tribefolk from './tribefolk.js';

export const RACES = [
  amazons, dwarves, elves, ghouls, giants, halflings, humans, orcs, ratmen, skeletons, sorcerers, tritons, trolls, wizards,
  centaurs, gnomes, selkies, witches, wraiths, imps, tribefolk,
];
/** The 14 races of the base game (races without a `pack`). */
export const BASE_RACES = RACES.filter((r) => !r.pack);
export const RACE = Object.fromEntries(RACES.map((r) => [r.id, r]));
