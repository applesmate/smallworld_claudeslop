// Tokens lent to a race for one conquest phase only (Amazons, Rallying), and handed back afterwards.
import { clearRegion } from './regions.js';

export function borrowTokens(ctx, count) {
  ctx.combo.hand += count;
  ctx.g.turnState.borrowed = (ctx.g.turnState.borrowed || 0) + count;
}

/** Hands back everything borrowed: from hand first, then spare tokens, then whole regions if it must. */
export function returnBorrowedTokens(ctx, label) {
  const { g, combo } = ctx;
  let owed = g.turnState.borrowed || 0;
  g.turnState.borrowed = 0;
  const fromHand = Math.min(owed, combo.hand);
  combo.hand -= fromHand;
  owed -= fromHand;
  while (owed > 0) {
    const spare = ctx.regions().filter((i) => g.regions[i].tokens > 1);
    if (!spare.length) break;
    spare.sort((a, b) => g.regions[b].tokens - g.regions[a].tokens);
    g.regions[spare[0]].tokens--;
    owed--;
  }
  if (owed > 0) {
    const order = g.turnState.conquered.slice().reverse().concat(ctx.regions());
    for (const i of order) {
      if (owed <= 0) break;
      if (g.regions[i].owner !== combo.id) continue;
      owed -= g.regions[i].tokens;
      ctx.log(`${label} withdraw from ${ctx.map.names[i]}.`);
      clearRegion(g.regions[i]);
    }
  }
}
