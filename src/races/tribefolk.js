/** Tribefolk unite the lost tribes rather than fighting them. */
export default {
  id: 'tribefolk', name: 'Tribefolk', pack: 'uprising', tokens: 6, maxTokens: 11, color: '#8d6e63', botValue: 1,
  icon: 'M5 21 17 6M17 6l3-3-1 4zM8 12c-2-1-3-3-3-5 2 0 4 1 5 3',
  description: 'Lost tribes do not defend against them, and each lost-tribe region they win this turn earns +1 coin.',
  conquestDiscount: ({ g }, r) => g.regions[r].lostTribe || 0,
  onRegionTaken({ g }, r, { hadLostTribe }) { if (hadLostTribe) g.turnState.counters.tribesWon = (g.turnState.counters.tribesWon || 0) + 1; },
  score: ({ g }) => [['Tribefolk · tribes won', g.turnState.counters.tribesWon || 0]],
};
