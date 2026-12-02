// Generated region names, flavoured by terrain.
const PREFIXES = ['Ash', 'Bel', 'Cor', 'Dun', 'Eld', 'Fen', 'Gal', 'Hol', 'Ir', 'Kel', 'Lor', 'Mor', 'Nim', 'Orr', 'Pel', 'Quel', 'Ros', 'Sel', 'Tor', 'Ul', 'Vor', 'Wyn', 'Yar', 'Zan', 'Bram', 'Cair', 'Drem', 'Gorm', 'Hask', 'Lun'];
const SUFFIXES = {
  farm: ['field', 'shire', 'acre', 'meadow', 'stead'],
  forest: ['wood', 'holt', 'grove', 'weald', 'thicket'],
  hill: ['down', 'knoll', 'brae', 'rise', 'tor'],
  mount: ['crag', 'peak', 'spire', 'horn', 'fell'],
  swamp: ['marsh', 'fen', 'mire', 'bog', 'slough'],
};

export function nameRegions(terrain, rnd) {
  const used = new Set();
  return terrain.map((t) => {
    let name;
    let guard = 0;
    do {
      const prefix = PREFIXES[Math.floor(rnd() * PREFIXES.length)];
      if (t === 'sea') name = `Sea of ${prefix}ar`;
      else if (t === 'lake') name = `${prefix} Mere`;
      else name = prefix + SUFFIXES[t][Math.floor(rnd() * SUFFIXES[t].length)];
    } while (used.has(name) && ++guard < 50);
    used.add(name);
    return name;
  });
}
