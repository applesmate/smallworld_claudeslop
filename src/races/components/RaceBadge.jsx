import { RACE } from '../index.js';
import { Icon, inkOn } from '../../components/Icon.jsx';

export function RaceBadge({ race }) {
  const r = RACE[race];
  return (
    <span className="badge" style={{ background: r.color, color: inkOn(r.color) }} title={r.name}>
      <Icon path={r.icon} />
    </span>
  );
}
