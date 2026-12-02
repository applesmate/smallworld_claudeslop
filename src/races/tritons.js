/** Tritons strike along the coasts. */
export default {
  id: 'tritons', name: 'Tritons', tokens: 6, maxTokens: 11, color: '#00a3b8', botValue: 1,
  icon: 'M12 21V7M6 3v4a6 6 0 0 0 12 0V3M12 3v4',
  description: 'Conquer coastal regions (next to a Sea or Lake) for 1 fewer token.',
  conquestDiscount: ({ map }, r) => (map.coastal[r] ? 1 : 0),
};
