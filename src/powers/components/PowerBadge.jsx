import { POWER } from '../index.js';
import { Icon } from '../../components/Icon.jsx';

export function PowerBadge({ power }) {
  const p = POWER[power];
  return <span className="pbadge" title={p.name}><Icon path={p.icon} /></span>;
}
