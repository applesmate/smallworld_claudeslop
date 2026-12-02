/** Dwarves profit from mines, even after their race has gone into decline. */
export default {
  id: 'dwarves', name: 'Dwarves', tokens: 3, maxTokens: 8, color: '#a0522d', botValue: 0,
  icon: 'M12 3v18M12 5c4-2 8 0 8 4s-4 6-8 4M12 5c-3 1-5 2-5 4s2 3 5 4',
  description: '+1 coin for each Mine region held, even while in decline.',
  scoresInDecline: true,
  holdValue: (map, r) => (map.symbol[r] === 'mine' ? 1 : 0),
  score({ map }, regions) {
    return [['Dwarves · mines', regions.filter((r) => map.symbol[r] === 'mine').length]];
  },
};
