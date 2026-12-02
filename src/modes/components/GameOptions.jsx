// Choose the map and expansion packs for a game. Locked choices show the level that unlocks them.
import { EXPANSIONS } from '../../expansions/index.js';
import { MAP_STYLES } from '../../land/mapStyles.js';
import { MapPreview } from '../../land/components/MapPreview.jsx';
import { STANDARD_MAP_SEEDS } from '../../land/mapStyles.js';

export const newMapSeed = () => Math.floor(Math.random() * 1e9);
export const defaultOptions = () => ({ randomMap: false, mapSeed: newMapSeed(), mapStyle: 'classic', packs: [] });

export function GameOptions({ value, onChange, unlocks, playerCount, readOnly = false }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const seed = value.randomMap ? value.mapSeed : STANDARD_MAP_SEEDS[playerCount];
  const togglePack = (id) => set({ packs: value.packs.includes(id) ? value.packs.filter((x) => x !== id) : [...value.packs, id] });
  return (
    <fieldset className="options" disabled={readOnly}>
      <legend className="small mut">Map &amp; expansions</legend>
      <div className="map-pick">
        <MapPreview playerCount={playerCount} seed={seed} style={value.mapStyle} prefix="opt" className="map-thumb" />
        <div className="map-controls">
          <label className="check"><input type="radio" name="map" checked={!value.randomMap} onChange={() => set({ randomMap: false })} /> Standard map</label>
          <label className={'check' + (unlocks.randomMap ? '' : ' locked')} title={unlocks.randomMap ? undefined : 'Reach level 2'}>
            <input type="radio" name="map" disabled={!unlocks.randomMap} checked={value.randomMap} onChange={() => set({ randomMap: true })} /> Random map {!unlocks.randomMap && <span className="lock">Lv 2</span>}
          </label>
          {value.randomMap && !readOnly && <button type="button" className="sm" onClick={() => set({ mapSeed: newMapSeed() })}>New random map</button>}
          <select aria-label="Map style" value={value.mapStyle} onChange={(e) => set({ mapStyle: e.target.value })}>
            {Object.values(MAP_STYLES).map((s) => (
              <option key={s.id} value={s.id} disabled={!unlocks.mapStyles.includes(s.id)}>{s.name}{unlocks.mapStyles.includes(s.id) ? '' : ' (Strange Lands, Lv 7)'}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="packs">
        {EXPANSIONS.filter((x) => !x.mapStyles).map((x) => {
          const open = unlocks.packs.includes(x.id);
          return (
            <label key={x.id} className={'check pack' + (open ? '' : ' locked')} title={x.description}>
              <input type="checkbox" disabled={!open} checked={value.packs.includes(x.id)} onChange={() => togglePack(x.id)} />
              <span><b>{x.name}</b>{!open && <span className="lock">Lv {x.level}</span>}<br /><span className="small mut">{x.description}</span></span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** One line describing a room's options, for players who aren't the host. */
export function describeOptions(options) {
  const packs = EXPANSIONS.filter((x) => (options.packs || []).includes(x.id)).map((x) => x.name);
  const style = MAP_STYLES[options.mapStyle] ? MAP_STYLES[options.mapStyle].name : 'Classic';
  return `${options.randomMap ? 'Random' : 'Standard'} ${style.toLowerCase()} map${packs.length ? ' · ' + packs.join(', ') : ' · base game only'}`;
}
