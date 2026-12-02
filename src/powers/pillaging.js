export default {
  id: 'pillaging', name: 'Pillaging', tokens: 5, botValue: 0,
  icon: 'M12 3c3 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z',
  description: '+1 coin for each non-empty region conquered this turn.',
  rewardsNonEmptyConquest: 1,
  score: ({ g }) => [['Pillaging', g.turnState.nonEmpty || 0]],
};
