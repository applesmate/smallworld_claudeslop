import { POWERS } from '../index.js';
import { PowerBadge } from './PowerBadge.jsx';

export function PowerReference() {
  return (
    <div className="ref">
      {POWERS.map((p) => (
        <div key={p.id}>
          <PowerBadge power={p.id} />
          <div><b>{p.name}</b> <span className="mut">+{p.tokens} tokens</span><br />{p.description}</div>
        </div>
      ))}
    </div>
  );
}
