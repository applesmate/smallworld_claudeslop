// A player's name, coloured and titled when they have earned (or been given) it.
export function PlayerName({ name, style }) {
  if (!style) return <>{name}</>;
  return (
    <>
      <span className="styled-name" style={{ color: style.color }}>{name}</span>
      {style.title && <span className="title-chip" style={{ borderColor: style.color, color: style.color }}>{style.title}</span>}
    </>
  );
}
