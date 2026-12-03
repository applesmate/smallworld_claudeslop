// End-of-game XP breakdown for every ruler.
import { xpFor, levelOf, XP_REWARDS } from '../xp.js';
import { BOT_LEVELS } from '../../bots/names.js';
import { PlayerName } from '../../unlocks/components/PlayerName.jsx';

export function XpTable({ game, recordFor, nameStyleFor, gameId }) {
  const rows = game.players.map((p, i) => ({ p, x: xpFor(game, i) })).sort((a, b) => b.p.coins - a.p.coins);
  return (
    <>
      <table className="xpt">
        <thead><tr><th>Ruler</th><th>Coins</th><th>XP</th></tr></thead>
        <tbody>
          {rows.map(({ p, x }) => {
            const record = recordFor(p);
            const after = record && record.seen.includes(gameId) ? record : null;
            const levelledUp = after && levelOf(after.xp).level > levelOf(after.xp - x.total).level;
            return (
              <tr key={p.uid}>
                <td>
                  <span className="dot inline" style={{ background: p.color }} /> <b><PlayerName name={p.name} style={nameStyleFor(p)} /></b>{x.won && ' (winner)'}
                  {p.bot && <span className="bottag">{BOT_LEVELS[p.bot]}</span>}
                  <br /><span className="small mut">{x.won ? `win +${x.win} · ` : ''}{x.lands} lands +{x.landXP} · {x.coins} collected +{x.coinXP}</span>
                  {after && <><br /><span className={'small ' + (levelledUp ? 'lvup' : 'mut')}>{levelledUp ? 'Level up! ' : ''}Now Lv {levelOf(after.xp).level} {levelOf(after.xp).title}</span></>}
                </td>
                <td>{p.coins}</td>
                <td><b>{p.bot ? '—' : '+' + x.total}</b></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="small mut">XP: +{XP_REWARDS.win} for a win (shared on a tie), +{XP_REWARDS.land} per land conquered, +{XP_REWARDS.coin} per coin collected. Bots don't earn XP.</div>
    </>
  );
}
