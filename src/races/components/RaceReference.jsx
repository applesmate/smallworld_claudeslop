import { RACES } from '../index.js';
import { RaceBadge } from './RaceBadge.jsx';

export function RaceReference() {
  return (
    <div className="ref">
      {RACES.map((r) => (
        <div key={r.id}>
          <RaceBadge race={r.id} />
          <div><b>{r.name}</b> <span className="mut">{r.tokens} tokens</span><br />{r.description}</div>
        </div>
      ))}
    </div>
  );
}
