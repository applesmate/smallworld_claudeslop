/** Witches curse their neighbours' land so it yields nothing. */
const hex = {
  id: 'hex', phase: 'conquer', kind: 'target',
  label: (ctx, armed) => (armed ? 'Cancel hex' : 'Cast a hex'),
  hint: 'Click an enemy region next to your Witches: it earns its owner nothing until it changes hands.',
  available: ({ g }) => (g.turnState.used.hex ? 'Only one hex per turn' : true),
  valid(ctx, r) {
    const { g, map, combo } = ctx, region = g.regions[r];
    if (!region.owner || g.combos[region.owner].owner === g.cur) return 'Hex an enemy region';
    if (region.hex) return 'Already hexed';
    if (!map.adj[r].some((a) => g.regions[a].owner === combo.id)) return 'Must be next to your Witches';
    return true;
  },
  run(ctx, r) {
    const { g } = ctx;
    g.regions[r].hex = 1;
    g.turnState.used.hex = 1;
    g.turnState.attacked[g.combos[g.regions[r].owner].owner] = 1;
    ctx.log(`${g.players[g.cur].name}'s Witches hex ${ctx.map.names[r]}.`);
    return true;
  },
};

export default {
  id: 'witches', name: 'Witches', pack: 'omens', tokens: 5, maxTokens: 12, color: '#6a1b9a', botValue: 1.5,
  icon: 'M5 10h14l-1 7a4 4 0 0 1-4 3h-4a4 4 0 0 1-4-3zM4 10h16M9 6c0-1 1-2 2-2M14 7c1-2 2-2 3-1',
  description: 'Once per turn, hex an enemy region next to yours: it earns its owner no coins until it changes hands.',
  actions: [hex],
  markers: [{ field: 'hex', name: 'Hex', noIncome: true,
    icon: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', bg: '#4a148c', fg: '#e1bee7', note: 'Earns its owner no coins.' }],
};
