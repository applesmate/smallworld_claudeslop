// Waiting room: share the code, see who's in, pick your token skin; the host adds bots,
// chooses the map and expansions, and starts.
import { useState } from 'react';
import { PLAYER_COLORS, MAX_PLAYERS } from '../../core/constants.js';
import { BOT_LEVELS } from '../../bots/names.js';
import { GameOptions, describeOptions } from '../../modes/components/GameOptions.jsx';
import { SkinPicker } from '../../unlocks/components/SkinPicker.jsx';
import { PlayerName } from '../../unlocks/components/PlayerName.jsx';

export function LobbyScreen({ code, players, spectators, isHost, hostUid, me, options, onOptions, unlocks, mySkin, onSkin, nameStyleFor,
  onAddBot, onRemoveBot, onStart, onLeave, onCopy }) {
  const [level, setLevel] = useState('medium');
  const seated = players.some((p) => p.uid === me);
  return (
    <section className="lobby">
      <div className="box narrow-box">
        <div className="mut small">Room code — share it with 1 to 5 friends</div>
        <div className="row nowrap"><div className="code">{code}</div><button className="sm grow-0" onClick={onCopy}>Copy code</button></div>
        <div className="seats">
          {players.map((s, i) => (
            <div className="seat" key={s.uid}>
              <span className="dot" style={{ background: PLAYER_COLORS[i] }} />
              <b><PlayerName name={s.name} style={s.bot ? null : nameStyleFor(s)} /></b>
              {s.bot && <span className="bottag">{BOT_LEVELS[s.bot]}</span>}
              {s.uid === me && <span className="mut">(you)</span>}
              {hostUid === s.uid && <span className="chip push-right">host</span>}
              {s.bot && isHost && <button className="sm push-right" onClick={() => onRemoveBot(s.uid)} aria-label={`Remove ${s.name}`}>Remove</button>}
            </div>
          ))}
          {spectators > 0 && <div className="small mut">{spectators} more will watch as spectators.</div>}
          {Array.from({ length: Math.max(0, 2 - players.length) }, (_, i) => <div className="seat mut" key={'w' + i}>Waiting for a ruler…</div>)}
        </div>
        {isHost && players.length < MAX_PLAYERS && (
          <div className="addbot">
            <select aria-label="Bot difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
              {Object.entries(BOT_LEVELS).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
            </select>
            <button onClick={() => onAddBot(level)}>Add bot</button>
          </div>
        )}
        {isHost
          ? <GameOptions value={options} onChange={onOptions} unlocks={unlocks} playerCount={Math.max(2, players.length)} />
          : <div className="small"><b>Game:</b> {describeOptions(options)}</div>}
        {seated && unlocks.skins.length > 1 && (
          <div><div className="small mut gap-below">Your token skin</div><SkinPicker unlocked={unlocks.skins} value={mySkin} onChange={onSkin} /></div>
        )}
        <div className="small mut">
          {isHost
            ? players.length < 2 ? 'You need at least 2 players — invite friends or add bots.' : `${players.length} players ready — start when everyone is in. Bots play from your device, so keep this page open.`
            : 'Waiting for the host to start the game…'}
        </div>
        <div className="row">
          <button onClick={onLeave}>Leave</button>
          {isHost && <button className="pri" disabled={players.length < 2} onClick={onStart}>Start game</button>}
        </div>
      </div>
    </section>
  );
}
