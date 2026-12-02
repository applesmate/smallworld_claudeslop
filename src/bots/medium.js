// Medium bots: most tokens for the money, cheapest regions first, decline when spent.
export default {
  id: 'medium',
  pickOffer({ g, affordable, offerTokens }) {
    let best = affordable[0], bestValue = -Infinity;
    for (const i of affordable) {
      const offer = g.market[i];
      const v = offerTokens(offer) + offer.coins - i * 1.3 + (Math.random() - 0.5);
      if (v > bestValue) { bestValue = v; best = i; }
    }
    return best;
  },
  shouldDecline: ({ tokensNext, regionCount }) => tokensNext < 4 || (tokensNext < 6 && regionCount >= 8),
  useSorcery: () => true,
  dragonTarget: (candidates) => (candidates[0] && candidates[0].cost >= 3 ? candidates[0].r : null),
  chooseConquest({ affordable, reachable, canFinal }) {
    if (affordable.length) {
      const best = affordable.reduce((a, b) => ((b.value / b.need + Math.random() * 0.15) > (a.value / a.need) ? b : a));
      return { type: 'conquer', r: best.r };
    }
    const nearest = reachable.slice().sort((a, b) => a.gap - b.gap)[0];
    if (canFinal && nearest && nearest.gap <= 1) return { type: 'final', r: nearest.r };
    return { type: 'finish' };
  },
  rankRegions: (regions, threatOf) => regions.slice().sort((a, b) => threatOf(b) - threatOf(a)),
  declineAfterConquest: ({ tokensNext }) => tokensNext < 4,
};
