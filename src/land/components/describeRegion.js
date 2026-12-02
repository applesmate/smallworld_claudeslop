// Plain-text facts about a region for the tooltip and the info panel.
import { RACE } from '../../races/index.js';
import { TERRAINS, SYMBOLS } from '../terrain.js';
import { allMarkers } from '../../core/abilities.js';
import { forceId } from '../../core/queries.js';
import * as turn from '../../turn/actions.js';

export function describeRegion(game, map, r, { canAct, armed }) {
  const region = game.regions[r];
  const lines = [[TERRAINS[map.terrain[r]].name, map.symbol[r] && SYMBOLS[map.symbol[r]].name, map.edge[r] && 'edge'].filter(Boolean).join(' · ')];
  if (region.owner) {
    const c = game.combos[region.owner];
    lines.push(`${game.players[c.owner].name}: ${RACE[c.race].name}${c.dec ? ' (in decline)' : ''} × ${region.tokens}`);
  } else lines.push(region.lostTribe ? 'Lost Tribe × 1' : 'Empty');
  const markers = allMarkers().filter((m) => region[m.field]).map((m) => (m.counted && region[m.field] > 1 ? `${region[m.field]} ${m.name.toLowerCase()}s` : m.name));
  if (markers.length) lines.push(markers.join(' · '));
  let hint = null;
  if (canAct && turn.isConquering(game)) {
    if (armed) {
      const ok = turn.specialActionValid(game, armed, r);
      hint = ok === true ? 'Valid target' : ok;
    } else {
      const k = turn.costOf(game, forceId(game), r);
      const need = turn.tokensNeeded(game, r);
      hint = k.ok ? `Conquer for ${need} token${need > 1 ? 's' : ''}${k.mods.length ? ` (${k.mods.join(', ')})` : ''}` : k.why;
    }
  }
  return { title: map.names[r], lines, hint };
}
