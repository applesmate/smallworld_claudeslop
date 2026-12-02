// Redeployment: move tokens, place camps/fortresses/heroes, choose a peace, end the turn.
import { HandCount } from './HandCount.jsx';
import { ComboCard } from './ComboCard.jsx';
import { ScorePreview } from '../../coins/components/ScorePreview.jsx';
import { availableSpecialActions, specialActionValid } from '../actions.js';
import { POWER } from '../../powers/index.js';

export function redeployControls({ game, map, combo, selected, act }) {
  const inDecline = game.phase === 'declineRedeploy';
  const specials = inDecline ? [] : availableSpecialActions(game);
  const regionActions = specials.filter((a) => a.kind === 'region');
  const playerActions = specials.filter((a) => a.kind === 'player');
  const region = selected != null && game.regions[selected].owner === combo.id ? game.regions[selected] : null;

  return {
    info: (
      <>
        <p>Redeploy: click your regions and move tokens. Every region keeps at least one.</p>
        <HandCount combo={combo} />
      </>
    ),
    buttons: (
      <>
        {combo.hand > 0 && <button onClick={() => act('spreadTokens')}>Spread hand evenly</button>}
        {!inDecline && POWER[combo.power].declineAfterConquest && <button className="danger" onClick={() => act('decline')}>Decline now ({POWER[combo.power].name})</button>}
        {inDecline
          ? <button className="pri" onClick={() => act('endDeclineConquest')}>Done with this race</button>
          : <button className="pri" onClick={() => act('endTurn')}>End turn &amp; score</button>}
      </>
    ),
    extra: (
      <>
        {region && (
          <div className="ctl">
            <span className="lbl">{map.names[selected]} · {region.tokens} token(s)</span>
            <button className="sm" disabled={region.tokens <= 1} onClick={() => act('adjustTokens', selected, -1)}>− token</button>
            <button className="sm" disabled={!combo.hand} onClick={() => act('adjustTokens', selected, 1)}>+ token</button>
            {regionActions.map((a) => (
              <button key={a.id} className="sm" disabled={specialActionValid(game, a.id, selected) !== true}
                title={specialActionValid(game, a.id, selected) === true ? undefined : specialActionValid(game, a.id, selected)}
                onClick={() => act('special', a.id, selected)}>{a.label(a.ctx, selected)}</button>
            ))}
          </div>
        )}
        {playerActions.map((a) => {
          const options = a.options(a.ctx), current = a.selected(a.ctx);
          return (
            <div className="ctl" key={a.id}>
              <label className="lbl" htmlFor={'pa-' + a.id}>{a.label(a.ctx)}</label>
              <select id={'pa-' + a.id} value={current == null ? '' : String(current)} onChange={(e) => act('special', a.id, e.target.value === '' ? null : Number(e.target.value))}>
                <option value="">Nobody</option>
                {options.map((q) => <option key={q} value={q}>{game.players[q].name}</option>)}
              </select>
            </div>
          );
        })}
        {!inDecline && <ScorePreview game={game} />}
        <ComboCard combo={combo} />
      </>
    ),
  };
}
