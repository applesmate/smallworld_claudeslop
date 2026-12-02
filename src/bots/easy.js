// Easy bots: grab a cheap race, conquer at random, often stop early.
const chance = (p) => Math.random() < p;
const anyOf = (list) => list[Math.floor(Math.random() * list.length)];

export default {
  id: 'easy',
  pickOffer: ({ affordable }) => anyOf(affordable.slice(0, 3)),
  shouldDecline: ({ tokensNext }) => (tokensNext < 3 && chance(0.5)) || chance(0.03),
  useSorcery: () => chance(0.6),
  dragonTarget: (candidates) => (chance(0.5) ? anyOf(candidates).r : null),
  chooseConquest({ affordable, reachable, canFinal }) {
    if (affordable.length && chance(0.85)) return { type: 'conquer', r: anyOf(affordable).r };
    if (reachable.length && canFinal && chance(0.3)) return { type: 'final', r: anyOf(reachable).r };
    return { type: 'finish' };
  },
  rankRegions: (regions) => regions.slice().sort(() => Math.random() - 0.5),
  declineAfterConquest: () => false,
};
