// Hard bots: value races by this map and the turns left, weigh regions by position,
// time declines against what's for hire, and gamble on the die only when it pays.
import { offerValue } from './evaluate.js';

export default {
  id: 'hard',
  deepRegionValue: true,
  pickOffer({ g, affordable }) {
    let best = affordable[0], bestValue = -Infinity;
    for (const i of affordable) {
      const v = offerValue(g, g.market[i], i) + (Math.random() - 0.5) * 0.3;
      if (v > bestValue) { bestValue = v; best = i; }
    }
    return best;
  },
  shouldDecline({ tokensNext, regionCount, bestOfferTokens, turnsAfter }) {
    if (tokensNext < 4 || (tokensNext < 6 && regionCount >= 8)) return true;
    if (tokensNext <= 5 && bestOfferTokens >= 9) return true;
    return tokensNext <= 7 && bestOfferTokens >= tokensNext + 6 && turnsAfter >= 2;
  },
  useSorcery: () => true,
  dragonTarget: (candidates) => (candidates[0] && candidates[0].cost >= 3 ? candidates[0].r : null),
  chooseConquest({ affordable, reachable, canFinal, lastTurn }) {
    if (affordable.length) {
      const best = affordable.reduce((a, b) => (b.value / b.need > a.value / a.need ? b : a));
      return { type: 'conquer', r: best.r };
    }
    const nearest = reachable.slice().sort((a, b) => a.gap - b.gap || b.value - a.value)[0];
    if (canFinal && nearest && (nearest.gap <= 1 || (lastTurn && nearest.gap <= 2))) return { type: 'final', r: nearest.r };
    return { type: 'finish' };
  },
  rankRegions: (regions, threatOf) => regions.slice().sort((a, b) => threatOf(b) - threatOf(a)),
  declineAfterConquest: ({ tokensNext }) => tokensNext < 5,
};
