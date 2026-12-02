const PAYOUT = 3;

export default {
  id: 'doomed', name: 'Doomed', pack: 'omens', tokens: 5, botValue: 0,
  icon: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9',
  description: `+${PAYOUT} coins when this race goes into decline.`,
  oneOffIncome: PAYOUT,
  onDecline({ g, log }) {
    const p = g.players[g.cur];
    p.coins += PAYOUT;
    p.earned = (p.earned || 0) + PAYOUT;
    log(`${p.name}'s doomed race leaves a ${PAYOUT}-coin legacy.`);
  },
};
