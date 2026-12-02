// Region state on the board. Marker meanings (defense, immunity, visuals) are
// declared by the race or power that places them; this file only knows the fields.

/** Every marker field a region can carry. Kept in sync with race/power `markers` (see tests). */
export const MARKER_FIELDS = ['lair', 'fort', 'enc', 'hero', 'dragon', 'hole', 'hex'];

export function newRegion(hasLostTribe) {
  const region = { owner: null, tokens: 0, lostTribe: hasLostTribe ? 1 : 0 };
  for (const f of MARKER_FIELDS) region[f] = 0;
  return region;
}

/** Empties a region: no owner, no tokens, no markers (lost tribes are handled by the caller). */
export function clearRegion(region) {
  region.owner = null;
  region.tokens = 0;
  for (const f of MARKER_FIELDS) region[f] = 0;
}
