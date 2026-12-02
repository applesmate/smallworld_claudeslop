/** Berserkers roll the reinforcement die before each conquest instead of at the end. */
export default {
  id: 'berserk', name: 'Berserk', tokens: 4, botValue: 1.5,
  icon: 'M13 2 5 14h6l-1 8 8-12h-6z',
  description: 'Roll the reinforcement die before each conquest; the roll lowers that conquest’s cost.',
  noFinalConquest: true,
  actions: [{
    id: 'berserk', phase: 'conquer', kind: 'instant', random: true,
    label: () => 'Roll Berserk die',
    available: ({ g }) => (g.turnState.dieBonus == null ? true : 'Use your current roll first'),
    run(ctx) {
      const roll = ctx.roll();
      ctx.g.turnState.dieBonus = roll;
      ctx.g.lastRoll = { roll, who: ctx.g.cur };
      ctx.log(`${ctx.g.players[ctx.g.cur].name}'s Berserkers roll ${roll}.`);
      return true;
    },
  }],
};
