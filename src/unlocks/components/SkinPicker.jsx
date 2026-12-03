// Choose your token skin; locked skins show the level that unlocks them.
import { SKINS } from '../skins.js';
import { SkinChip, SkinDefs } from './SkinChip.jsx';
import { RACE } from '../../races/index.js';

export function SkinPicker({ unlocked, value, onChange, sampleRace = 'humans', ring = '#e5484d' }) {
  const race = RACE[sampleRace];
  return (
    <div className="skins" role="radiogroup" aria-label="Token skin">
      <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}><SkinDefs prefix="pick" /></svg>
      {SKINS.map((s) => {
        const open = unlocked.includes(s.id);
        return (
          <button key={s.id} role="radio" aria-checked={value === s.id} className={'skin' + (value === s.id ? ' on' : '')} disabled={!open}
            title={open ? s.name : `${s.name} — reach level ${s.level}`} onClick={() => onChange(s.id)}>
            <svg viewBox="0 0 48 48" aria-hidden="true"><SkinChip x={24} y={24} r={17} skin={s.id} raceColor={race.color} icon={race.icon} ring={ring} prefix="pick" /></svg>
            <span>{open ? s.name : `Lv ${s.level}`}</span>
          </button>
        );
      })}
    </div>
  );
}
