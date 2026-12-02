/** Ghouls keep fighting after decline: all tokens stay and they conquer before your active race. */
export default {
  id: 'ghouls', name: 'Ghouls', tokens: 5, maxTokens: 10, color: '#5c6b73', botValue: 1.5,
  icon: 'M6 21v-7l-2-3M10 21V9L9 4M14 21V9l1-5M18 21v-7l2-3M6 14h12',
  description: 'In decline they keep every token and still conquer at the start of each of your turns (no power).',
  keepsTokensInDecline: true,
  conquersInDecline: true,
};
