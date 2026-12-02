// Looks up the race and power behind a combo and gathers the abilities that are in force.
import { RACE, RACES } from '../races/index.js';
import { POWER, POWERS } from '../powers/index.js';

export const raceOf = (combo) => RACE[combo.race];
export const powerOf = (combo) => POWER[combo.power];
export const comboName = (combo) => `${POWER[combo.power].name} ${RACE[combo.race].name}`;

/** Race and power abilities that apply right now (none for a race in decline). */
export const activeAbilities = (combo) => (combo.dec ? [] : [RACE[combo.race], POWER[combo.power]]);
export const hasAbility = (combo, flag) => activeAbilities(combo).some((a) => a[flag]);

/** Special actions (sorcery, dragon, camps, …) offered by a combo in a phase ('conquer' or 'redeploy'). */
export function specialActions(combo, phase) {
  return activeAbilities(combo).flatMap((source) => (source.actions || []).filter((a) => a.phase === phase).map((a) => ({ action: a, source })));
}

let markerCache = null;
/** Every board marker declared by any race or power, with its rules and look. */
export function allMarkers() {
  if (!markerCache) markerCache = [...RACES, ...POWERS].flatMap((x) => (x.markers || []).map((m) => ({ ...m, source: x.id })));
  return markerCache;
}
export const markerDefense = (region) => allMarkers().reduce((sum, m) => sum + (m.defense ? (region[m.field] || 0) * m.defense : 0), 0);
export const immunityOf = (region) => allMarkers().find((m) => m.immune && region[m.field]) || null;
export const markersClearedOnDecline = () => allMarkers().filter((m) => m.clearOnDecline).map((m) => m.field);
/** A region whose markers say it earns its owner nothing this turn (e.g. a Witches' hex). */
export const earnsNothing = (region) => allMarkers().some((m) => m.noIncome && region[m.field]);
/** Extra defense the holder's own abilities give their regions (e.g. Wraiths). */
export const holderDefense = (combo) => activeAbilities(combo).reduce((sum, a) => sum + (a.defenseBonus || 0), 0);
