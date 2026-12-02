// Registry of the 20 special powers. Each power lives in its own file and uses the same
// hook names as races (see ../races/index.js), plus these flags:
//   reachesAnywhere, conquersWater, noFinalConquest, spiritDecline, declineAfterConquest,
//   extraReach(ctx, region), onTurnEnd(ctx), flatIncome / oneOffIncome (bot hints).
import alchemist from './alchemist.js';
import berserk from './berserk.js';
import bivouacking from './bivouacking.js';
import commando from './commando.js';
import diplomat from './diplomat.js';
import dragonmaster from './dragonmaster.js';
import flying from './flying.js';
import forest from './forest.js';
import fortified from './fortified.js';
import heroic from './heroic.js';
import hill from './hill.js';
import merchant from './merchant.js';
import mounted from './mounted.js';
import pillaging from './pillaging.js';
import seafaring from './seafaring.js';
import spirit from './spirit.js';
import stout from './stout.js';
import swamp from './swamp.js';
import underworld from './underworld.js';
import wealthy from './wealthy.js';
// Expansion packs (see ../expansions/index.js)
import vanguard from './vanguard.js';
import garrisoned from './garrisoned.js';
import rallying from './rallying.js';
import doomed from './doomed.js';
import plundering from './plundering.js';
import graverobbing from './graverobbing.js';
import liberators from './liberators.js';

export const POWERS = [
  alchemist, berserk, bivouacking, commando, diplomat, dragonmaster, flying, forest, fortified, heroic, hill, merchant, mounted, pillaging, seafaring, spirit, stout, swamp, underworld, wealthy,
  vanguard, garrisoned, rallying, doomed, plundering, graverobbing, liberators,
];
/** The 20 powers of the base game (powers without a `pack`). */
export const BASE_POWERS = POWERS.filter((p) => !p.pack);
export const POWER = Object.fromEntries(POWERS.map((p) => [p.id, p]));
