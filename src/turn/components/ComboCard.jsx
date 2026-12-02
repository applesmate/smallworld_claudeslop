import { RACE } from '../../races/index.js';
import { POWER } from '../../powers/index.js';
import { RaceBadge } from '../../races/components/RaceBadge.jsx';
import { PowerBadge } from '../../powers/components/PowerBadge.jsx';

/** The race (and power, unless in decline) a player is using, with what they do. */
export function ComboCard({ combo }) {
  const race = RACE[combo.race], power = POWER[combo.power];
  return (
    <div className="ctl">
      <div className="row nowrap">
        <RaceBadge race={combo.race} />{!combo.dec && <PowerBadge power={combo.power} />}
        <b className="grow">{combo.dec ? `${race.name} (in decline)` : `${power.name} ${race.name}`}</b>
      </div>
      <div className="small mut">{race.description}{!combo.dec && <><br />{power.description}</>}</div>
    </div>
  );
}
