/** Builds a power that pays +1 coin per region of one terrain type. */
export function terrainBonus({ id, name, terrain, icon, botValue = 0 }) {
  return {
    id, name, tokens: 4, botValue, icon,
    description: `+1 coin for each ${name} region held.`,
    holdValue: (map, r) => (map.terrain[r] === terrain ? 1 : 0),
    score: ({ map }, regions) => [[name, regions.filter((r) => map.terrain[r] === terrain).length]],
  };
}
