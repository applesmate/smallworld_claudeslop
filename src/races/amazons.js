import { clearRegion } from '../core/regions.js';

const EXTRA = 4;

/** Amazons borrow four extra tokens for conquering and give them back before redeploying. */
export default {
  id: 'amazons', name: 'Amazons', tokens: 6, maxTokens: 15, color: '#d81b60', botValue: 3,
  icon: 'M7 3c9 3 9 15 0 18M7 3v18M3 12h16M16 9l3 3-3 3',
  description: 'Four extra tokens join every conquest phase, then leave before redeployment.',
  tokensNextTurnBonus: EXTRA,

  onConquestStart({ g, combo }) {
    combo.hand += EXTRA;
    g.turnState.amazonsOut = EXTRA;
  },

  onConquestEnd(ctx) {
    const { g, combo } = ctx;
    let owed = g.turnState.amazonsOut || 0;
    g.turnState.amazonsOut = 0;
    const fromHand = Math.min(owed, combo.hand);
    combo.hand -= fromHand;
    owed -= fromHand;
    // Take spare tokens from the most crowded regions first.
    while (owed > 0) {
      const spare = ctx.regions().filter((i) => g.regions[i].tokens > 1);
      if (!spare.length) break;
      spare.sort((a, b) => g.regions[b].tokens - g.regions[a].tokens);
      g.regions[spare[0]].tokens--;
      owed--;
    }
    // Still owing: withdraw from the most recently taken regions.
    if (owed > 0) {
      const order = g.turnState.conquered.slice().reverse().concat(ctx.regions());
      for (const i of order) {
        if (owed <= 0) break;
        if (g.regions[i].owner !== combo.id) continue;
        owed -= g.regions[i].tokens;
        ctx.log(`The Amazons withdraw from ${ctx.map.names[i]}.`);
        clearRegion(g.regions[i]);
      }
    }
  },
};
