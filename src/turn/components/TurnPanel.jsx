// The command tray under the map: shows the controls for the current phase.
import { forceId } from '../../core/queries.js';
import { PickPrompt } from './PickPrompt.jsx';
import { startControls } from './startControls.jsx';
import { conquestControls } from './conquestControls.jsx';
import { redeployControls } from './redeployControls.jsx';
import { WaitingNotice } from './WaitingNotice.jsx';
import { PlayerName } from '../../unlocks/components/PlayerName.jsx';

// Each builder returns { info, buttons, extra } for the tray's two columns.
const CONTROLS = { start: startControls, conquer: conquestControls, declineConquest: conquestControls, redeploy: redeployControls, declineRedeploy: redeployControls };

export function TurnPanel({ game, map, isYou, canAct, selected, armed, setArmed, clearSelection, act, undo, canUndo, regionInfo, endOfGame, nameStyle }) {
  if (game.over) return <div className="card turnbox one" id="turn">{endOfGame}</div>;
  const player = game.players[game.cur];
  const combo = game.combos[forceId(game)] || null;
  const heading = (
    <div className="row nowrap">
      <span className="dot big-dot" style={{ background: player.color }} />
      <h3 className="grow flush"><PlayerName name={player.name} style={nameStyle} />{isYou ? ' (you)' : ''}</h3>
      {game.lastRoll && game.lastRoll.who === game.cur && <span className="die" title="Last die roll">{game.lastRoll.roll}</span>}
    </div>
  );
  if (!canAct) {
    return <div className="card turnbox one" id="turn" aria-live="polite">{heading}<WaitingNotice player={player} phase={game.phase} combo={combo} regionInfo={regionInfo} /></div>;
  }
  const build = CONTROLS[game.phase];
  const parts = build
    ? build({ game, map, combo, selected, armed, setArmed, act, clearSelection })
    : { info: <PickPrompt player={player} />, buttons: null, extra: null };
  return (
    <div className="card turnbox" id="turn" aria-live="polite">
      <div className="tl">{heading}{parts.info}</div>
      <div className="tr">
        <div className="acts">{parts.buttons}{canUndo && <button className="sm" onClick={undo}>Undo</button>}</div>
        {parts.extra}
      </div>
    </div>
  );
}
