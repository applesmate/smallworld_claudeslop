// Map styles change how land is dressed: how much water, and which terrain is favoured.
// `bias` lowers a terrain's placement score, so negative numbers make it more common.
export const MAP_STYLES = {
  classic:     { id: 'classic',     name: 'Classic',     extraSeas: 0, extraLakes: 0, bias: {}, description: 'The familiar balance of land and water.' },
  archipelago: { id: 'archipelago', name: 'Archipelago', extraSeas: 3, extraLakes: 2, bias: {}, description: 'Seas and lakes everywhere: coasts matter, and Seafaring shines.' },
  highlands:   { id: 'highlands',   name: 'Highlands',   extraSeas: 0, extraLakes: 0, bias: { mount: -5, hill: -3 }, description: 'Rugged country of mountains and hills that is slow to conquer.' },
  marshlands:  { id: 'marshlands',  name: 'Marshlands',  extraSeas: 0, extraLakes: 2, bias: { swamp: -5, forest: -2 }, description: 'Fens, bogs and black woods around many lakes.' },
};
export const styleFor = (id) => MAP_STYLES[id] || MAP_STYLES.classic;

/** Fixed layouts used until a player unlocks random maps. */
export const STANDARD_MAP_SEEDS = { 2: 7102, 3: 7103, 4: 7104, 5: 7105, 6: 7106 };
