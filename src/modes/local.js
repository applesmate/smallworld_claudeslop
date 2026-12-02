// Local play on one screen: pass-and-play, against bots, or a mix.
const humans = (g) => g.players.filter((p) => !p.bot);

export default {
  id: 'local',
  label: (g) => (humans(g).length > 1 ? 'Pass-and-play' : 'Local game'),
  /** Any human seat may be played from this screen. */
  canAct: (g) => !!g && !g.over && !g.players[g.cur].bot,
  /** This screen runs all bots. */
  drivesBots: (g) => !!g && !g.over && !!g.players[g.cur].bot,
  /** Whose view this is: the only human, or whoever's turn it is. */
  viewer(g) {
    const h = g.players.map((p, i) => (p.bot ? -1 : i)).filter((i) => i >= 0);
    return h.length === 1 ? h[0] : g.cur;
  },
  /** With several humans sharing the screen nothing is secret; alone against bots, theirs stay hidden. */
  revealCoins: (g) => g.over || humans(g).length !== 1,
  announceTurns: (g) => humans(g).length > 1,
};
