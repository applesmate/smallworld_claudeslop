export default {
  id: 'alchemist', name: 'Alchemist', tokens: 4, botValue: 0,
  icon: 'M9 3h6M10 3v6l-5 10h14l-5-10V3M7.5 15h9',
  description: '+2 coins at the end of each turn while active.',
  flatIncome: 2,
  score: () => [['Alchemist', 2]],
};
