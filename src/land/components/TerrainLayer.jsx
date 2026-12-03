// The static board: region fills, terrain textures, spline borders and terrain/symbol plaques.
import { memo } from 'react';
import { TERRAINS, SYMBOLS, isWaterTerrain } from '../terrain.js';
import { MapPatterns } from './MapPatterns.jsx';
import { SkinDefs } from '../../unlocks/components/SkinChip.jsx';
import { MapIcon } from '../../components/Icon.jsx';

function Plaque({ map, r, prefix }) {
  const [x, y] = map.plaque[r];
  const symbol = map.symbol[r] && SYMBOLS[map.symbol[r]];
  const width = symbol ? 48 : 26;
  return (
    <g transform={`translate(${x},${y})`} filter={`url(#${prefix}-shadow)`}>
      <rect x={-width / 2} y={-13} width={width} height={26} rx={13} fill="#fbf6e9" stroke="#6b5532" strokeWidth="1.2" />
      <MapIcon path={TERRAINS[map.terrain[r]].icon} x={symbol ? -11 : 0} y={0} size={17} color="#4a3a22" width={2} />
      {symbol && <MapIcon path={symbol.icon} x={11} y={0} size={17} color={symbol.color} />}
    </g>
  );
}

export const TerrainLayer = memo(function TerrainLayer({ map, prefix, interactive = true, plaques = true }) {
  const regions = [...Array(map.n).keys()];
  return (
    <>
      <MapPatterns prefix={prefix} />
      <SkinDefs prefix={prefix} />
      <rect width={map.width} height={map.height} fill={TERRAINS.sea.color} />
      <g>
        {regions.map((r) => (
          <path key={r} d={map.paths[r]} fill={TERRAINS[map.terrain[r]].color} fillRule="evenodd"
            className={interactive ? 'reg' : undefined} data-r={interactive ? r : undefined} />
        ))}
      </g>
      <g pointerEvents="none">
        {regions.map((r) => <path key={r} d={map.paths[r]} fill={`url(#${prefix}-${map.terrain[r]})`} fillRule="evenodd" />)}
      </g>
      <rect width={map.width} height={map.height} fill={`url(#${prefix}-vignette)`} pointerEvents="none" />
      <g fill="none" stroke="#2b2216" strokeWidth="3.2" strokeLinejoin="round" pointerEvents="none">
        {regions.map((r) => <path key={r} d={map.paths[r]} />)}
      </g>
      <g fill="none" stroke="#f7edd2" strokeWidth="1" strokeOpacity=".35" strokeLinejoin="round" pointerEvents="none" transform="translate(.8 .8)">
        {regions.map((r) => <path key={r} d={map.paths[r]} />)}
      </g>
      {plaques && (
        <g pointerEvents="none">
          {regions.filter((r) => !isWaterTerrain(map.terrain[r])).map((r) => <Plaque key={r} map={map} r={r} prefix={prefix} />)}
        </g>
      )}
    </>
  );
});
