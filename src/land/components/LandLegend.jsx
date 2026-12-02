import { TERRAINS, SYMBOLS, LOST_TRIBE } from '../terrain.js';
import { allMarkers } from '../../core/abilities.js';
import { Icon } from '../../components/Icon.jsx';

export function LandLegend() {
  return (
    <div className="ref">
      {Object.values(TERRAINS).map((t) => (
        <div key={t.id}>
          <span className="badge" style={{ background: t.color, color: '#2b2216' }}><Icon path={t.icon} /></span>
          <div><b>{t.name}</b><br />{t.note}</div>
        </div>
      ))}
      {[...Object.values(SYMBOLS), LOST_TRIBE, ...allMarkers()].map((s) => (
        <div key={s.name}>
          <span className="pbadge light"><Icon path={s.icon} /></span>
          <div><b>{s.name}</b><br />{s.note}</div>
        </div>
      ))}
    </div>
  );
}
