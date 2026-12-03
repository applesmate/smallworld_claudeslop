const STRONG = 3;

export default {
  id: 'garrisoned', name: 'Garrisoned', pack: 'borderlands', tokens: 4, botValue: 0.5,
  icon: 'M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6zM9 11h.5M12 11h.5M15 11h.5',
  description: `+1 coin for each region holding ${STRONG} or more tokens.`,
  flatIncome: 1,
  score: ({ g }, regions) => [['Garrisons', regions.filter((r) => g.regions[r].tokens >= STRONG).length]],
};
