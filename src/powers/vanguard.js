export default {
  id: 'vanguard', name: 'Vanguard', pack: 'borderlands', tokens: 4, botValue: 1,
  icon: 'M6 21V3M6 4h11l-3 4 3 4H6',
  description: 'Your first conquest each turn costs 2 fewer tokens.',
  conquestDiscount: ({ g }) => (g.turnState.conquered.length === 0 ? 2 : 0),
};
