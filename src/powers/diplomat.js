/** Diplomats sign a one-turn peace with an opponent they left alone. */
const peaceOptions = ({ g }) => g.players.map((p, i) => i).filter((i) => i !== g.cur && g.players[i].active && !g.turnState.attacked[i]);

export default {
  id: 'diplomat', name: 'Diplomat', tokens: 5, botValue: 1,
  icon: 'M6 4h11a2 2 0 0 1 0 4H8v11a2 2 0 0 1-4 0V6a2 2 0 0 1 2-2M11 12h6M11 16h6',
  description: 'At end of turn, choose an opponent you did not attack: their active race cannot attack yours on their next turn.',
  actions: [{
    id: 'diplomat', phase: 'redeploy', kind: 'player', label: () => 'Diplomat: make peace with…',
    options: peaceOptions,
    selected: ({ g }) => g.turnState.diplomat,
    run(ctx, target) {
      const { g } = ctx;
      if (target === null || target === '' || target === undefined) { g.turnState.diplomat = null; return true; }
      const q = Number(target);
      if (!peaceOptions(ctx).includes(q)) return 'Choose an opponent with an active race that you did not attack';
      g.turnState.diplomat = q;
      return true;
    },
  }],
  onTurnEnd({ g, log }) {
    if (g.turnState.diplomat == null) return;
    g.peace[g.cur] = g.turnState.diplomat;
    log(`${g.players[g.cur].name} signs a peace with ${g.players[g.turnState.diplomat].name}.`);
  },
};
