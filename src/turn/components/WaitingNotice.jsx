import { BOT_LEVELS } from '../../bots/names.js';
import { ComboCard } from './ComboCard.jsx';

const doing = (phase) => (phase === 'pick' ? 'choosing a race' : phase.includes('edeploy') ? 'redeploying' : 'on the march');

export function WaitingNotice({ player, phase, combo, regionInfo }) {
  return (
    <>
      <p className="mut">
        {player.bot ? `${player.name} (${BOT_LEVELS[player.bot].toLowerCase()}) is ${doing(phase)}…` : `Waiting for ${player.name} to play…`}
        {' '}<span className="pulse">●</span>
      </p>
      {player.bot && combo && <ComboCard combo={combo} />}
      {regionInfo && (
        <div className="ctl small">
          <b className="lbl">{regionInfo.title}</b>
          {regionInfo.lines.map((l, i) => <span key={i} className="lbl">{l}</span>)}
        </div>
      )}
    </>
  );
}
