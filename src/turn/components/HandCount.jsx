export function HandCount({ combo }) {
  if (!combo) return null;
  return <div className="hand"><span className="big">{combo.hand}</span><span className="mut">token{combo.hand === 1 ? '' : 's'} in hand</span></div>;
}
