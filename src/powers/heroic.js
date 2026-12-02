const HEROES = 2;

export default {
  id: 'heroic', name: 'Heroic', tokens: 5, botValue: 1,
  icon: 'M8 3l4 6 4-6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 15h2z',
  description: 'Place two Heroes at redeployment; their regions are immune.',
  markers: [{ field: 'hero', name: 'Hero', immune: true, clearOnDecline: true, blockedBy: 'Guarded by a Hero',
    icon: 'M8 3l4 6 4-6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13l1 2h2l-1.5 1.5.5 2-2-1-2 1 .5-2L9 15h2z', bg: '#ffd76a', fg: '#5a3d00', note: 'Region immune.' }],
  actions: [{
    id: 'hero', phase: 'redeploy', kind: 'region',
    label: (ctx, r) => (r != null && ctx.g.regions[r].hero ? 'Remove hero' : 'Place hero'),
    valid(ctx, r) {
      if (ctx.g.regions[r].owner !== ctx.combo.id) return 'Not your region';
      if (!ctx.g.regions[r].hero && ctx.regions().filter((i) => ctx.g.regions[i].hero).length >= HEROES) return 'Both heroes are placed — remove one first';
      return true;
    },
    run(ctx, r) { ctx.g.regions[r].hero = ctx.g.regions[r].hero ? 0 : 1; return true; },
  }],
};
