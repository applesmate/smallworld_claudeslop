// The interactive board with hover tooltips.
import { useState } from 'react';
import { TerrainLayer } from './TerrainLayer.jsx';
import { TokenLayer } from './TokenLayer.jsx';

export function MapView({ game, map, highlights, hand, armed, selected, showCosts, onRegionClick, describe }) {
  const [tip, setTip] = useState(null);
  const regionOf = (e) => { const el = e.target.closest && e.target.closest('[data-r]'); return el ? Number(el.dataset.r) : null; };
  return (
    <>
      <svg id="map" viewBox={`0 0 ${map.width} ${map.height}`} role="img" aria-label="Game map"
        onClick={(e) => { const r = regionOf(e); if (r != null) onRegionClick(r); }}
        onMouseMove={(e) => { const r = regionOf(e); setTip(r == null ? null : { r, x: e.clientX, y: e.clientY }); }}
        onMouseLeave={() => setTip(null)}>
        <TerrainLayer map={map} prefix="g" />
        <TokenLayer game={game} map={map} prefix="g" highlights={highlights} hand={hand} armed={armed} selected={selected} showCosts={showCosts} />
        <rect x="2" y="2" width={map.width - 4} height={map.height - 4} fill="none" stroke="#2b2216" strokeWidth="5" rx="6" pointerEvents="none" />
      </svg>
      {tip && <RegionTooltip {...tip} info={describe(tip.r)} />}
    </>
  );
}

function RegionTooltip({ x, y, info }) {
  const left = Math.min(window.innerWidth - 290, x + 16), top = Math.min(window.innerHeight - 160, y + 16);
  return (
    <div className="tip" style={{ left, top }}>
      <b>{info.title}</b>
      {info.lines.map((line, i) => <div key={i}>{line}</div>)}
      {info.hint && <i>{info.hint}</i>}
    </div>
  );
}
