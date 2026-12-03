/** Selkies live along the shore. */
export default {
  id: 'selkies', name: 'Selkies', pack: 'borderlands', tokens: 5, maxTokens: 10, color: '#4f7cac', botValue: 0.5,
  icon: 'M3 16c3 0 4-3 7-3s5 4 9 2c1-1 2-3 2-5M17 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4M3 20h18',
  description: '+1 coin for each coastal region (next to a Sea or Lake) held.',
  holdValue: (map, r) => (map.coastal[r] ? 1 : 0),
  score: ({ map }, regions) => [['Selkies · coast', regions.filter((r) => map.coastal[r]).length]],
};
