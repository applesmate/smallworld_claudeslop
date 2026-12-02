export default {
  id: 'plundering', name: 'Plundering', pack: 'omens', tokens: 4, botValue: 1,
  icon: 'M8 4h8l-2 3h-4zM7 9c-2 3-2 8 0 10h10c2-2 2-7 0-10zM10 13l4 4M14 13l-4 4',
  description: 'Once per turn per opponent, take 1 coin from a player whose active race you conquer.',
  onRegionTaken({ g, log }, r, { previous }) {
    if (!previous || previous.dec || previous.owner === g.cur) return;
    const key = 'plunder:' + previous.owner, victim = g.players[previous.owner], me = g.players[g.cur];
    if (g.turnState.used[key] || victim.coins < 1) return;
    g.turnState.used[key] = 1;
    victim.coins--;
    me.coins++;
    me.earned = (me.earned || 0) + 1;
    log(`${me.name} plunders a coin from ${victim.name}.`);
  },
};
