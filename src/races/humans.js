/** Humans farm the plains. */
export default {
  id: 'humans', name: 'Humans', tokens: 5, maxTokens: 10, color: '#1e88e5', botValue: 0,
  icon: 'M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6zM12 7v10M8 11h8',
  description: '+1 coin for each Farmland region held.',
  holdValue: (map, r) => (map.terrain[r] === 'farm' ? 1 : 0),
  score({ map }, regions) {
    return [['Humans · farmland', regions.filter((r) => map.terrain[r] === 'farm').length]];
  },
};
