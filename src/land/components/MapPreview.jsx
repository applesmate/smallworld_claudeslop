// A decorative map for the home screen.
import { useMemo } from 'react';
import { generateMap } from '../generateMap.js';
import { TerrainLayer } from './TerrainLayer.jsx';

export function MapPreview() {
  const map = useMemo(() => generateMap(4, 20261202), []);
  return (
    <svg viewBox={`0 0 ${map.width} ${map.height}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <TerrainLayer map={map} prefix="h" interactive={false} plaques={false} />
    </svg>
  );
}
