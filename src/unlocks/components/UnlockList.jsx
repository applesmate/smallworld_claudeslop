// The level ladder: what you have, and what's next.
import { UNLOCKS } from '../unlocks.js';
import { SKINS } from '../skins.js';

export function UnlockList({ unlocks }) {
  const rows = [
    ...UNLOCKS,
    ...SKINS.filter((s) => s.level > 1).map((s) => ({ level: s.level, id: 'skin:' + s.id, name: `${s.name} token skin`, description: 'A new look for your race chips.' })),
  ].sort((a, b) => a.level - b.level);
  return (
    <ul className="unlocks">
      {rows.map((u) => {
        const open = unlocks.all || unlocks.level >= u.level;
        return (
          <li key={u.id} className={open ? 'open' : ''}>
            <span className="lv">Lv {u.level}</span>
            <span><b>{u.name}</b>{open ? '' : <span className="locked"> · locked</span>}<br /><span className="small mut">{u.description}</span></span>
          </li>
        );
      })}
    </ul>
  );
}
