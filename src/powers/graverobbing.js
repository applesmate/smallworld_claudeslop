export default {
  id: 'graverobbing', name: 'Graverobbing', pack: 'omens', tokens: 4, botValue: 1,
  icon: 'M14 3l7 7M17.5 6.5 9 15M6 14l4 4-3 3-4-4z',
  description: '+1 token at redeployment for every region taken from a race in decline this turn.',
  onRegionTaken({ g }, r, { previous }) {
    if (previous && previous.dec) g.turnState.counters.graves = (g.turnState.counters.graves || 0) + 1;
  },
  onConquestEnd(ctx) {
    const found = Math.min(ctx.g.turnState.counters.graves || 0, Math.max(0, ctx.maxTokens() - ctx.tokens()));
    if (found > 0) { ctx.combo.hand += found; ctx.log(`Graverobbers recruit ${found} more.`); }
  },
};
