/** Orcs are paid for every occupied region they smash. */
export default {
  id: 'orcs', name: 'Orcs', tokens: 5, maxTokens: 10, color: '#7a8f1c', botValue: 1,
  icon: 'M4 9c0 7 4 11 8 11s8-4 8-11zM8 13l1-4M16 13l-1-4M9 16h6',
  description: '+1 coin for each non-empty region conquered this turn.',
  rewardsNonEmptyConquest: 1,
  score({ g }) {
    return [['Orcs · pillage', g.turnState.nonEmpty || 0]];
  },
};
