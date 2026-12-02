// Conquest: click highlighted regions; race and power actions; the final reinforcement roll.
import { HandCount } from './HandCount.jsx';
import { ComboCard } from './ComboCard.jsx';
import { availableSpecialActions, tokensNeeded } from '../actions.js';
import { hasAbility } from '../../core/abilities.js';

export function conquestControls({ game, map, combo, selected, armed, setArmed, act, clearSelection }) {
  const inDecline = game.phase === 'declineConquest';
  const finished = !!game.turnState.final;
  const specials = availableSpecialActions(game).filter((a) => a.kind === 'target' || a.kind === 'instant');
  const need = selected != null && !armed && !finished ? tokensNeeded(game, selected) : null;
  const offerFinal = need != null && need > combo.hand && combo.hand > 0 && !hasAbility(combo, 'noFinalConquest');
  const armedAction = specials.find((a) => a.id === armed);

  return {
    info: (
      <>
        <p>{inDecline ? 'Your race in decline attacks first. Click a highlighted region to take it.'
          : finished ? 'Conquests are over.' : armedAction ? armedAction.hint : 'Click a highlighted region. Gold = affordable, red = needs luck.'}</p>
        <HandCount combo={combo} />
      </>
    ),
    buttons: (
      <>
        {specials.map((a) => (
          <button key={a.id} className={armed === a.id ? 'pri' : ''} disabled={a.availability !== true || finished}
            title={a.availability === true ? undefined : a.availability}
            onClick={() => {
              if (a.kind === 'instant') act('special', a.id);
              else { setArmed(armed === a.id ? null : a.id); clearSelection(); }
            }}>
            {a.label(a.ctx, armed === a.id)}
          </button>
        ))}
        <button className="pri" onClick={() => { clearSelection(); setArmed(null); act(inDecline ? 'endDeclineConquest' : 'finishConquest'); }}>
          {inDecline ? 'Done with this race' : 'Finish conquering'}
        </button>
      </>
    ),
    extra: (
      <>
        {game.turnState.dieBonus != null && <div className="ctl"><span className="die">{game.turnState.dieBonus}</span> Berserk roll ready — it lowers your next conquest.</div>}
        {offerFinal && (
          <div className="ctl">
            <span className="lbl">{map.names[selected]} needs {need}; you have {combo.hand}.</span>
            <span className="small mut">Roll the reinforcement die (0, 0, 0, 1, 2, 3) for one final attempt. This ends your conquests.</span>
            <button className="pri sm" onClick={() => { const r = selected; clearSelection(); act('finalConquest', r); }}>Roll for final conquest</button>
          </div>
        )}
        <ComboCard combo={combo} />
      </>
    ),
  };
}
