const BONUS = 7;

export default {
  id: 'wealthy', name: 'Wealthy', tokens: 4, botValue: 0,
  icon: 'M6 7a6 2.5 0 1 0 12 0 6 2.5 0 1 0-12 0M6 7v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V7M6 11v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4',
  description: `+${BONUS} coins once, at the end of the first turn with this power.`,
  oneOffIncome: BONUS,
  score({ combo }, regions, { apply }) {
    if (combo.wealthPaid) return [];
    if (apply) combo.wealthPaid = true;
    return [['Wealthy', BONUS]];
  },
};
