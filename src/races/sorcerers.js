const MAX = 18;

/** Sorcerers turn lone enemy tokens into their own. */
const sorcery = {
  id: 'sorcery', phase: 'conquer', kind: 'target',
  label: (ctx, armed) => (armed ? 'Cancel sorcery' : 'Cast sorcery'),
  hint: 'Click a lone enemy token next to your Sorcerers.',
  valid(ctx, r) {
    const { g } = ctx, region = g.regions[r];
    if (!region.owner) return 'Nobody to bewitch';
    const victim = g.combos[region.owner];
    if (victim.dec || victim.owner === g.cur) return 'Only a lone active enemy token can be bewitched';
    if (region.tokens !== 1) return 'Only a region with exactly one token';
    if (g.turnState.used['sorcery:' + victim.owner]) return 'Already bewitched that player this turn';
    if (ctx.tokens() >= MAX) return 'No sorcerer tokens left';
    const cost = ctx.costOf(r);
    return cost.ok ? true : cost.why;
  },
  run(ctx, r) {
    const { g, combo } = ctx, region = g.regions[r], victim = g.combos[region.owner];
    g.turnState.attacked[victim.owner] = 1;
    g.turnState.used['sorcery:' + victim.owner] = 1;
    Object.assign(region, { owner: combo.id, tokens: 1, lair: 0, fort: 0, enc: 0 });
    g.players[g.cur].conquered = (g.players[g.cur].conquered || 0) + 1;
    ctx.log(`${g.players[g.cur].name}'s Sorcerers bewitch the ${ctx.raceName(victim)} in ${ctx.map.names[r]}.`);
    return true;
  },
};

export default {
  id: 'sorcerers', name: 'Sorcerers', tokens: 5, maxTokens: MAX, color: '#7e57c2', botValue: 2,
  icon: 'M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8 21h8l-1-4H9zM10 8.5a2 2 0 0 1 2-1.5',
  description: 'Once per turn per opponent, replace a lone active enemy token in a reachable region with one of yours from the supply.',
  actions: [sorcery],
};
