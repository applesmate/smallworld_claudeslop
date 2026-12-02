/** Giants stride down from the mountains they hold. */
export default {
  id: 'giants', name: 'Giants', tokens: 6, maxTokens: 11, color: '#8a6d3b', botValue: 0.5,
  icon: 'M6 21l5-9M11 12c-2-3 0-9 4-9s5 4 3 7-5 4-7 2z',
  description: 'Conquer regions next to a Mountain you hold for 1 fewer token.',
  conquestDiscount({ g, map, combo }, r) {
    return map.adj[r].some((a) => g.regions[a].owner === combo.id && map.terrain[a] === 'mount') ? 1 : 0;
  },
};
