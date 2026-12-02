export default {
  id: 'liberators', name: 'Liberators', pack: 'uprising', tokens: 4, botValue: 1,
  icon: 'M9 15l-2 2a3 3 0 0 1-4-4l2-2M15 9l2-2a3 3 0 0 0-4-4l-2 2M8 8 6 6M16 16l2 2',
  description: '+1 token in hand for each lost-tribe region you conquer: the freed tribe joins you.',
  onRegionTaken(ctx, r, { hadLostTribe }) {
    if (hadLostTribe && ctx.tokens() < ctx.maxTokens()) { ctx.combo.hand++; ctx.log('A freed tribe joins the cause.'); }
  },
};
