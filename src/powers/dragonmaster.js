/** The dragon takes any reachable region for one token and guards it until it flies again. */
export default {
  id: 'dragonmaster', name: 'Dragon Master', tokens: 5, botValue: 2,
  icon: 'M3 18c4-1 7-4 8-9 2 3 5 4 10 3-2 4-6 6-11 6zM11 9l1-5 2 4M3 18l2 3',
  description: 'Once per turn, take any reachable region with a single token. The Dragon makes it immune until it moves.',
  markers: [{ field: 'dragon', name: 'Dragon', immune: true, clearOnDecline: true, blockedBy: 'Guarded by a Dragon',
    icon: 'M3 18c4-1 7-4 8-9 2 3 5 4 10 3-2 4-6 6-11 6zM11 9l1-5 2 4M3 18l2 3', bg: '#c0392b', fg: '#ffffff', note: 'Region immune.' }],
  actions: [{
    id: 'dragon', phase: 'conquer', kind: 'target',
    label: (ctx, armed) => (armed ? 'Cancel dragon' : 'Dragon attack'),
    hint: 'Click any region you could conquer: the dragon takes it for 1 token.',
    available: (ctx) => (ctx.g.turnState.used.dragon ? 'The dragon already flew this turn' : ctx.combo.hand < 1 ? 'Need 1 token in hand' : true),
    valid(ctx, r) { const cost = ctx.costOf(r); return cost.ok ? true : cost.why; },
    run(ctx, r) {
      for (const i of ctx.regions()) ctx.g.regions[i].dragon = 0;
      ctx.take(r, 1);
      ctx.g.regions[r].dragon = 1;
      ctx.g.turnState.used.dragon = 1;
      ctx.log('The dragon settles there.');
      return true;
    },
  }],
};
