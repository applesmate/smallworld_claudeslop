const MAX = 20;

/** Skeletons raise new troops from the regions they overrun. */
export default {
  id: 'skeletons', name: 'Skeletons', tokens: 6, maxTokens: MAX, color: '#b8ae94', botValue: 2,
  icon: 'M6 11a6 6 0 0 1 12 0v4h-2v3H8v-3H6zM9.5 11h.5M14 11h.5M10.5 18v-2M13.5 18v-2',
  description: 'At redeployment, gain 1 token for every 2 non-empty regions conquered this turn.',
  rewardsNonEmptyConquest: 0.5,
  onConquestEnd(ctx) {
    const gained = Math.min(Math.floor((ctx.g.turnState.nonEmpty || 0) / 2), MAX - ctx.tokens());
    if (gained > 0) {
      ctx.combo.hand += gained;
      ctx.log(`${gained} Skeleton${gained > 1 ? 's' : ''} rise from the fallen.`);
    }
  },
};
