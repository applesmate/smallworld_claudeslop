import { borrowTokens, returnBorrowedTokens } from '../core/borrowedTokens.js';

const EXTRA = 4;

/** Amazons borrow four extra tokens for conquering and give them back before redeploying. */
export default {
  id: 'amazons', name: 'Amazons', tokens: 6, maxTokens: 15, color: '#d81b60', botValue: 3,
  icon: 'M7 3c9 3 9 15 0 18M7 3v18M3 12h16M16 9l3 3-3 3',
  description: 'Four extra tokens join every conquest phase, then leave before redeployment.',
  tokensNextTurnBonus: EXTRA,
  onConquestStart: (ctx) => borrowTokens(ctx, EXTRA),
  onConquestEnd: (ctx) => returnBorrowedTokens(ctx, 'The Amazons'),
};
