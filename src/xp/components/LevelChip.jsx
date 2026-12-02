import { levelOf } from '../xp.js';

export function LevelChip({ record }) {
  if (!record) return null;
  const l = levelOf(record.xp);
  return <span className="lvl" title={`${l.title} · ${record.xp} XP · ${record.wins} win${record.wins === 1 ? '' : 's'}`}>Lv {l.level}</span>;
}
