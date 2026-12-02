/** Centaurs gallop past the front line: regions two steps away are in reach. */
export default {
  id: 'centaurs', name: 'Centaurs', pack: 'borderlands', tokens: 5, maxTokens: 10, color: '#b5651d', botValue: 1.5,
  icon: 'M6 21v-6l-2-3 3-4 4-1 3 2 1 4-3 1v7M10 9h.5M17 13l3 2-1 6',
  description: 'May conquer regions two steps away from their own, across any one land region.',
  extraReach(ctx, r) {
    const { g, map, combo } = ctx;
    return map.adj[r].some((mid) => map.terrain[mid] !== 'sea' && map.terrain[mid] !== 'lake'
      && map.adj[mid].some((a) => g.regions[a].owner === combo.id));
  },
};
