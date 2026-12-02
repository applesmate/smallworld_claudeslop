/** Underworld races tunnel between caverns. */
export default {
  id: 'underworld', name: 'Underworld', tokens: 5, botValue: 0.8,
  icon: 'M3 21v-9a9 9 0 0 1 18 0v9M8 21v-5a4 4 0 0 1 8 0v5',
  description: 'Cavern regions cost 1 fewer token, and all Caverns count as adjacent.',
  conquestDiscount: ({ map }, r) => (map.symbol[r] === 'cavern' ? 1 : 0),
  extraReach: (ctx, r) => ctx.map.symbol[r] === 'cavern' && ctx.regions().some((a) => ctx.map.symbol[a] === 'cavern'),
};
