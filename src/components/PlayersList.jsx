// Everyone at the table: colour, level, races, regions held, and coins (when visible).
import { RACE } from '../races/index.js';
import { POWER } from '../powers/index.js';
import { regionsOf } from '../core/queries.js';
import { BOT_LEVELS } from '../bots/names.js';
import { RaceBadge } from '../races/components/RaceBadge.jsx';
import { PowerBadge } from '../powers/components/PowerBadge.jsx';
import { LevelChip } from '../xp/components/LevelChip.jsx';
import { CoinIcon } from '../coins/components/CoinIcon.jsx';
import { PlayerName } from '../unlocks/components/PlayerName.jsx';

function ComboTag({ combo }) {
  return (
    <span className={'mini' + (combo.dec ? ' dec' : '')} title={`${POWER[combo.power].name} ${RACE[combo.race].name}${combo.dec ? ' (in decline)' : ''}`}>
      <RaceBadge race={combo.race} />{!combo.dec && <PowerBadge power={combo.power} />}{RACE[combo.race].name}
    </span>
  );
}

export function PlayersList({ game, viewer, revealCoins, showYou, recordFor, nameStyleFor }) {
  return (
    <div className="card">
      <h3>Rulers</h3>
      {game.players.map((p, i) => {
        const combos = [p.active && game.combos[p.active], ...p.declined.map((d) => game.combos[d])].filter(Boolean);
        const regions = combos.reduce((s, c) => s + regionsOf(game, c.id).length, 0);
        return (
          <div className={'pl' + (i === game.cur && !game.over ? ' cur' : '')} key={p.uid}>
            <span className="dot" style={{ background: p.color }} />
            <span className="nm">
              <PlayerName name={p.name} style={nameStyleFor(p)} /><LevelChip record={recordFor(p)} />
              {p.bot && <span className="bottag">{BOT_LEVELS[p.bot]}</span>}
              {showYou && i === viewer && !p.bot && <span className="mut"> (you)</span>}
            </span>
            <span className="co"><CoinIcon />{revealCoins || i === viewer ? p.coins : '?'}</span>
            <div className="rc">
              {combos.length ? combos.map((c) => <ComboTag key={c.id} combo={c} />) : <span className="small mut">no race yet</span>}
              <span className="small mut">{regions} region{regions === 1 ? '' : 's'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
