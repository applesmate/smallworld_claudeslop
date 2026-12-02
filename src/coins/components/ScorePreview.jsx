import { scoreTurn } from '../scoring.js';

/** "This turn scores N: regions + bonuses" — a dry run of end-of-turn scoring. */
export function ScorePreview({ game }) {
  const s = scoreTurn(structuredClone(game), false);
  return (
    <div className="small mut gap-above">
      This turn scores <b>{s.total}</b>: {s.base} region{s.base === 1 ? '' : 's'}{s.parts.map(([label, n]) => ` + ${n} ${label}`).join('')}.
    </div>
  );
}
