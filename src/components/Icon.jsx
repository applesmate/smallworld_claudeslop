// Line icons on a 24×24 grid: <Icon> for HTML, <MapIcon> inside the board's SVG.
export function Icon({ path, className = 'ic', title }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      <path d={path} />
    </svg>
  );
}

export function MapIcon({ path, x, y, size, color, width = 2.2 }) {
  return (
    <g transform={`translate(${x - size / 2},${y - size / 2}) scale(${size / 24})`}>
      <path d={path} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Dark or light ink that reads on a given background colour. */
export function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62 ? '#1d1a14' : '#ffffff';
}
