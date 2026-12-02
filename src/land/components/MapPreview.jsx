// A small, non-interactive map: the home screen's hero image and the map picker in game options.
import { cachedMap } from '../mapCache.js';
import { TerrainLayer } from './TerrainLayer.jsx';

export function MapPreview({ playerCount = 4, seed = 20261202, style = 'classic', prefix = 'h', plaques = false, className }) {
  const map = cachedMap(playerCount, seed, style);
  return (
    <svg className={className} viewBox={`0 0 ${map.width} ${map.height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <TerrainLayer map={map} prefix={prefix} interactive={false} plaques={plaques} />
    </svg>
  );
}
