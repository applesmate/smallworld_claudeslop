import { borrowTokens, returnBorrowedTokens } from '../core/borrowedTokens.js';

const EXTRA = 2;

export default {
  id: 'rallying', name: 'Rallying', pack: 'borderlands', tokens: 3, botValue: 1.5,
  icon: 'M4 10v4h3l7 5V5L7 10zM17 9c1 1 1 5 0 6M19 7c2 2 2 8 0 10',
  description: 'Two extra tokens join every conquest phase, then leave before redeployment.',
  onConquestStart: (ctx) => borrowTokens(ctx, EXTRA),
  onConquestEnd: (ctx) => returnBorrowedTokens(ctx, 'The rallied troops'),
};
