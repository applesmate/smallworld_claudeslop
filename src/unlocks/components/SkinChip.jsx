// One race chip drawn in a skin. Used on the map (inside its SVG) and in skin previews.
import { skinFor } from '../skins.js';
import { MapIcon, inkOn } from '../../components/Icon.jsx';

const STAR_SPOTS = [[-8, -9], [7, -6], [-3, 9], [9, 6], [-10, 3]];

export function SkinDefs({ prefix }) {
  return (
    <defs>
      {['bronze', 'jade', 'frost', 'ember', 'starlight'].map((id) => {
        const s = skinFor(id);
        return (
          <radialGradient key={id} id={`${prefix}-skin-${id}`} cx="35%" cy="30%" r="75%">
            {s.gradient.map((c, i) => <stop key={i} offset={`${(i * 100) / (s.gradient.length - 1)}%`} stopColor={c} />)}
          </radialGradient>
        );
      })}
    </defs>
  );
}

export function SkinChip({ x, y, skin, raceColor, icon, ring, declined, prefix, r = 19 }) {
  const s = skinFor(skin);
  if (declined) {
    return (
      <>
        <circle cx={x} cy={y} r={r} fill="#8b8577" stroke={ring} strokeWidth={4} strokeDasharray="5 3" />
        <MapIcon path={icon} x={x} y={y} size={r * 1.16} color="#f3efe6" width={2.3} />
      </>
    );
  }
  const fill = s.gradient ? `url(#${prefix}-skin-${s.id})` : s.fill === 'race' ? raceColor : s.fill;
  const solid = s.gradient ? s.gradient[1] : s.fill === 'race' ? raceColor : s.fill;
  const ink = s.ink === 'auto' ? inkOn(solid) : s.ink === 'race' ? raceColor : s.ink;
  const k = r / 19;
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={ring} strokeWidth={4} />
      {s.inner && <circle cx={x} cy={y} r={r - 4} fill="none" stroke={raceColor} strokeWidth={1.6} />}
      {s.stars && STAR_SPOTS.map(([dx, dy], i) => <circle key={i} cx={x + dx * k} cy={y + dy * k} r={0.9 * k} fill="#fff6c8" />)}
      <MapIcon path={icon} x={x} y={y} size={r * 1.16} color={ink} width={2.3} />
    </>
  );
}
