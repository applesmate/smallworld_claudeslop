// The six race-and-power pairs for hire, with what each costs and the coins sitting on it.
import { useState } from 'react';
import { RACE } from '../../races/index.js';
import { POWER } from '../../powers/index.js';
import { pickCost } from '../market.js';
import { RaceBadge } from '../../races/components/RaceBadge.jsx';
import { PowerBadge } from '../../powers/components/PowerBadge.jsx';

export function Market({ game, canPick, onPick }) {
  const [open, setOpen] = useState(null);
  const coins = game.players[game.cur].coins;
  return (
    <div className="card">
      <h3>Races for hire</h3>
      <div className="small mut gap-below">Skipping a pair costs 1 coin, left on it for the next taker.</div>
      <div className="market">
        {game.market.map((offer, i) => {
          const race = RACE[offer.race], power = POWER[offer.power], cost = pickCost(i);
          return (
            <div key={offer.race + offer.power} className={'combo' + (open === i ? ' open' : '')}>
              <div className="who"><RaceBadge race={offer.race} /><PowerBadge power={offer.power} /></div>
              <button className="combo-name" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                <b>{power.name} {race.name}</b>
                <small>{race.tokens + power.tokens} tokens · {cost ? `costs ${cost}` : 'free'}{offer.coins ? ` · ${offer.coins} on it` : ''}</small>
              </button>
              {canPick ? <button className={'sm' + (i === 0 ? ' pri' : '')} disabled={coins < cost} onClick={() => onPick(i)}>Take</button> : <span />}
              {open === i && <div className="desc"><b>{race.name}:</b> {race.description}<br /><b>{power.name}:</b> {power.description}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
