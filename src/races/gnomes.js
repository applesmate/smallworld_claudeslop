/** Gnomes tunnel through mountains and mine them for coin. */
export default {
  id: 'gnomes', name: 'Gnomes', pack: 'borderlands', tokens: 6, maxTokens: 11, color: '#c0392b', botValue: 0.5,
  icon: 'M9 4h6M10 4v2h4V4M8 6h8l-1 11H9zM12 9v5M10 21h4M12 17v4',
  description: 'Mountains cost 1 fewer token to conquer, and each Mountain held earns +1 coin.',
  conquestDiscount: ({ map }, r) => (map.terrain[r] === 'mount' ? 1 : 0),
  holdValue: (map, r) => (map.terrain[r] === 'mount' ? 1 : 0),
  score: ({ map }, regions) => [['Gnomes · mountains', regions.filter((r) => map.terrain[r] === 'mount').length]],
};
