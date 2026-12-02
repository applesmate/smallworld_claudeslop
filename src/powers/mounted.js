export default {
  id: 'mounted', name: 'Mounted', tokens: 5, botValue: 1.5,
  icon: 'M6 4v8a6 6 0 0 0 12 0V4M9.5 4v8a2.5 2.5 0 0 0 5 0V4',
  description: 'Hill and Farmland conquests cost 1 fewer token.',
  conquestDiscount: ({ map }, r) => (map.terrain[r] === 'hill' || map.terrain[r] === 'farm' ? 1 : 0),
};
