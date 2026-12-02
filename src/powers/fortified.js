const MAX_FORTS = 6;
const fortCount = (ctx) => ctx.regions().filter((i) => ctx.g.regions[i].fort).length;

/** One fortress a turn: permanent defense, and coins while the race is active. */
export default {
  id: 'fortified', name: 'Fortified', tokens: 3, botValue: 1,
  icon: 'M6 21V9h12v12zM6 9V4h3v2h2V4h2v2h2V4h3v5M10 21v-5h4v5',
  description: 'Build one Fortress per turn (6 max): +1 defense always, +1 coin each while active.',
  markers: [{ field: 'fort', name: 'Fortress', defense: 1,
    icon: 'M6 21V9h12v12zM6 9V4h3v2h2V4h2v2h2V4h3v5M10 21v-5h4v5', bg: '#d9cbb0', fg: '#3b2a14', note: '+1 defense.' }],
  flatIncome: 1.2,
  actions: [{
    id: 'fortify', phase: 'redeploy', kind: 'region', label: () => 'Build fortress',
    valid(ctx, r) {
      if (ctx.g.regions[r].owner !== ctx.combo.id) return 'Not your region';
      if (ctx.g.turnState.used.fortify) return 'One fortress per turn';
      if (ctx.g.regions[r].fort) return 'Already fortified';
      if (fortCount(ctx) >= MAX_FORTS) return `All ${MAX_FORTS} fortresses built`;
      return true;
    },
    run(ctx, r) {
      ctx.g.regions[r].fort = 1;
      ctx.g.turnState.used.fortify = 1;
      ctx.log(`${ctx.g.players[ctx.g.cur].name} raises a fortress in ${ctx.map.names[r]}.`);
      return true;
    },
  }],
  score: (ctx, regions) => [['Fortresses', regions.filter((i) => ctx.g.regions[i].fort).length]],
};
