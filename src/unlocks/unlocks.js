// What each XP level unlocks. A player's unlocks come from their XP record, plus any
// perks on their account (some accounts have everything unlocked).
import { levelOf, TITLES } from '../xp/xp.js';
import { EXPANSIONS } from '../expansions/index.js';
import { MAP_STYLES } from '../land/mapStyles.js';
import { SKINS } from './skins.js';

export const MAX_LEVEL = TITLES.length;
export const GOLD = '#e8b931';

/** Everything that can be unlocked, in level order (skins are listed separately). */
export const UNLOCKS = [
  { level: 2, id: 'randomMap', name: 'Random maps', description: 'Play on a freshly generated map, and reroll it until you like it.' },
  ...EXPANSIONS.map((x) => ({ level: x.level, id: 'pack:' + x.id, name: x.name, description: x.description, pack: x.id })),
  { level: MAX_LEVEL, id: 'goldTitle', name: 'Gold title', description: 'Your name and the Legend title shine in gold.' },
].sort((a, b) => a.level - b.level);

export function unlocksFor(record, perks) {
  const all = !!(perks && perks.unlockAll);
  const level = levelOf(record ? record.xp : 0).level;
  const reached = (needed) => all || level >= needed;
  const packs = EXPANSIONS.filter((x) => reached(x.level)).map((x) => x.id);
  const mapStyles = Object.keys(MAP_STYLES).filter((id) => id === 'classic' || EXPANSIONS.some((x) => packs.includes(x.id) && (x.mapStyles || []).includes(id)));
  return {
    level,
    all,
    randomMap: reached(2),
    packs,
    mapStyles,
    skins: SKINS.filter((s) => reached(s.level)).map((s) => s.id),
    goldTitle: reached(MAX_LEVEL),
    has: (id) => { const u = UNLOCKS.find((x) => x.id === id); return !!u && reached(u.level); },
  };
}

/** How a player's name is shown: account colour first (e.g. magenta), then gold at the top level. */
export function nameStyleFor(record, perks) {
  if (perks && perks.nameColor) return { color: perks.nameColor, title: perks.title || null };
  if (record && levelOf(record.xp).level >= MAX_LEVEL) return { color: GOLD, title: TITLES[MAX_LEVEL - 1] };
  return null;
}

/** Drops anything the host hasn't unlocked from a set of game options. */
export function allowedOptions(options, unlocks) {
  const packs = (options.packs || []).filter((id) => unlocks.packs.includes(id));
  const mapStyle = unlocks.mapStyles.includes(options.mapStyle) ? options.mapStyle : 'classic';
  return { packs, mapStyle, randomMap: !!options.randomMap && unlocks.randomMap, mapSeed: options.mapSeed };
}
