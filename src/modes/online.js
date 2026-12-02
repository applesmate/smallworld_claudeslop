// Online play through a room code: each player acts from their own device; the host runs the bots.
export default {
  id: 'online',
  label: (g, session) => `Room ${session.code}`,
  canAct: (g, session) => !!g && !g.over && !g.players[g.cur].bot && g.players[g.cur].uid === session.me,
  drivesBots: (g, session) => !!g && !g.over && !!g.players[g.cur].bot && !!session.room && session.room.host === session.me,
  viewer: (g, session) => g.players.findIndex((p) => p.uid === session.me),
  revealCoins: (g) => g.over,
  announceTurns: () => false,
};
