// Everything on top of the land: highlights, the selection, race chips, lost tribes, markers, costs.
import { RACE } from '../../races/index.js';
import { LOST_TRIBE } from '../terrain.js';
import { allMarkers } from '../../core/abilities.js';
import { MapIcon } from '../../components/Icon.jsx';
import { SkinChip } from '../../unlocks/components/SkinChip.jsx';

function Chip({ x, y, color, icon, count, ring, declined, shadow, skin = 'classic', prefix }) {
  return (
    <g filter={shadow}>
      <SkinChip x={x} y={y} skin={skin} raceColor={color} icon={icon} ring={ring} declined={declined} prefix={prefix} />
      {count > 1 && (
        <g>
          <circle cx={x + 15} cy={y + 14} r={10} fill="#fff" stroke="#2b2216" strokeWidth="1.5" />
          <text x={x + 15} y={y + 18.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#2b2216">{count}</text>
        </g>
      )}
    </g>
  );
}

function Marker({ x, y, marker, count, shadow }) {
  return (
    <g filter={shadow}>
      <circle cx={x} cy={y} r={11} fill={marker.bg} stroke="#2b2216" strokeWidth="1.3" />
      <MapIcon path={marker.icon} x={x} y={y} size={14} color={marker.fg} width={2.4} />
      {count > 1 && <text x={x - 12} y={y + 4} textAnchor="end" fontSize="13" fontWeight="800" fill="#fff" stroke="#2b2216" strokeWidth="3" paintOrder="stroke">{count}</text>}
    </g>
  );
}

export function TokenLayer({ game, map, prefix, highlights, hand, armed, selected, showCosts }) {
  const shadow = `url(#${prefix}-shadow)`;
  const markers = allMarkers();
  return (
    <g pointerEvents="none">
      {Object.keys(highlights).map((key) => {
        const r = Number(key), affordable = armed || highlights[r] <= hand;
        return <path key={'h' + r} d={map.paths[r]} fill={affordable ? '#fff3c4' : '#ffd0c8'} fillOpacity=".28" stroke={affordable ? '#f2b632' : '#e5484d'} strokeWidth="3" className="pulse" />;
      })}
      {selected != null && (
        <g>
          <path d={map.paths[selected]} fill="none" stroke="#fff" strokeWidth="5" />
          <path d={map.paths[selected]} fill="none" stroke="#2b2216" strokeWidth="1.5" strokeDasharray="6 5" />
        </g>
      )}
      {game.regions.map((region, r) => {
        const [x, y] = map.center[r];
        const owner = region.owner && game.combos[region.owner];
        const placed = markers.filter((m) => region[m.field]);
        const cost = highlights[r];
        return (
          <g key={r}>
            {owner && <Chip x={x} y={y} color={RACE[owner.race].color} icon={RACE[owner.race].icon} count={region.tokens} ring={game.players[owner.owner].color} declined={owner.dec} shadow={shadow} skin={game.players[owner.owner].skin} prefix={prefix} />}
            {!owner && region.lostTribe > 0 && <Chip x={x} y={y} color={LOST_TRIBE.color} icon={LOST_TRIBE.icon} count={region.lostTribe} ring="#3b2a14" shadow={shadow} prefix={prefix} />}
            {placed.map((m, i) => <Marker key={m.field} x={x - 28} y={y - 14 + i * 22} marker={m} count={region[m.field]} shadow={shadow} />)}
            {showCosts && cost != null && (
              <g>
                <circle cx={x + 20} cy={y - 20} r={12} fill={cost <= hand ? '#f2b632' : '#e5484d'} stroke="#2b2216" strokeWidth="1.5" />
                <text x={x + 20} y={y - 15.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={cost <= hand ? '#3b2a00' : '#fff'}>{cost}</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}
