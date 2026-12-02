/** Imps are at their most profitable once their empire has crumbled. */
export default {
  id: 'imps', name: 'Imps', pack: 'omens', tokens: 7, maxTokens: 13, color: '#d84315', botValue: 1,
  icon: 'M7 9 5 4l4 3M17 9l2-5-4 3M6 13a6 6 0 0 0 12 0 6 6 0 0 0-12 0M10 13h.5M14 13h.5M10 16h4',
  description: 'Once in decline, each region they still hold earns 1 extra coin.',
  scoresInDecline: true,
  score: ({ combo }, regions) => (combo.dec ? [['Imps · mischief', regions.length]] : []),
};
