// Start of turn: ready troops and conquer, abandon a region first, or go into decline.
import { ComboCard } from './ComboCard.jsx';

export function startControls({ game, map, combo, selected, act, clearSelection }) {
  const canAbandon = selected != null && game.regions[selected].owner === combo.id;
  return {
    info: <p>Ready your troops: all but one token per region return to your hand. Click one of your regions first if you want to abandon it.</p>,
    buttons: (
      <>
        <button className="pri" onClick={() => { clearSelection(); act('startConquest'); }}>Ready troops &amp; conquer</button>
        <button className="danger" onClick={() => { clearSelection(); act('decline'); }}>Go into decline</button>
      </>
    ),
    extra: (
      <>
        {canAbandon && (
          <div className="ctl">
            <span className="lbl">{map.names[selected]} · {game.regions[selected].tokens} token(s)</span>
            <button className="danger sm" onClick={() => { act('abandon', selected); clearSelection(); }}>Abandon region</button>
          </div>
        )}
        <ComboCard combo={combo} />
      </>
    ),
  };
}
