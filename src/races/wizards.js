/** Wizards draw coins from magic sources. */
export default {
  id: 'wizards', name: 'Wizards', tokens: 5, maxTokens: 10, color: '#3949ab', botValue: 0,
  icon: 'M4 20h16M7 20l5-17 5 17M9.5 13h5M15 6l1-2 1 2-1 1z',
  description: '+1 coin for each Magic Source region held.',
  holdValue: (map, r) => (map.symbol[r] === 'magic' ? 1 : 0),
  score({ map }, regions) {
    return [['Wizards · magic', regions.filter((r) => map.symbol[r] === 'magic').length]];
  },
};
