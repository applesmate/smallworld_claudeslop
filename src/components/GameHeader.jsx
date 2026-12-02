export const BOT_SPEEDS = [[900, 'Bots: slow'], [450, 'Bots: normal'], [120, 'Bots: fast']];

export function GameHeader({ game, modeLabel, speed, onSpeed, hasBots, onRules, onLeave }) {
  return (
    <header>
      <h2>Crowded Realms</h2>
      <span className="chip">{modeLabel}</span>
      <span className="chip">Turn {Math.min(game.turn, game.maxTurns)} / {game.maxTurns}</span>
      <div className="track" aria-hidden="true">
        {Array.from({ length: game.maxTurns }, (_, i) => <i key={i} className={i + 1 < game.turn ? 'done' : i + 1 === game.turn ? 'now' : ''} />)}
      </div>
      {hasBots && (
        <select className="speed" aria-label="Bot speed" value={speed} onChange={(e) => onSpeed(Number(e.target.value))}>
          {BOT_SPEEDS.map(([ms, label]) => <option key={ms} value={ms}>{label}</option>)}
        </select>
      )}
      <button className="sm" onClick={onRules}>Races &amp; rules</button>
      <button className="sm" onClick={onLeave}>Leave</button>
    </header>
  );
}
