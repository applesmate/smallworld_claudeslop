const CAMPS = 5;
const campsUsed = (ctx) => ctx.regions().reduce((sum, i) => sum + ctx.g.regions[i].enc, 0);

export default {
  id: 'bivouacking', name: 'Bivouacking', tokens: 5, botValue: 1.5,
  icon: 'M3 20 12 4l9 16zM12 4v16M9 20l3-6 3 6',
  description: 'Five Encampments to place at redeployment; each adds +1 defense. Move them freely every turn.',
  markers: [{ field: 'enc', name: 'Encampment', defense: 1, clearOnDecline: true, counted: true,
    icon: 'M3 20 12 4l9 16zM12 4v16M9 20l3-6 3 6', bg: '#f0e2c0', fg: '#6b3a12', note: '+1 defense each.' }],
  actions: [
    { id: 'camp-remove', phase: 'redeploy', kind: 'region', label: () => '− camp',
      valid: (ctx, r) => (ctx.g.regions[r].owner !== ctx.combo.id ? 'Not your region' : ctx.g.regions[r].enc ? true : 'No encampment here'),
      run: (ctx, r) => { ctx.g.regions[r].enc--; return true; } },
    { id: 'camp-add', phase: 'redeploy', kind: 'region', label: (ctx) => `+ camp (${CAMPS - campsUsed(ctx)} left)`,
      valid: (ctx, r) => (ctx.g.regions[r].owner !== ctx.combo.id ? 'Not your region' : campsUsed(ctx) < CAMPS ? true : `All ${CAMPS} encampments placed`),
      run: (ctx, r) => { ctx.g.regions[r].enc++; return true; } },
  ],
};
