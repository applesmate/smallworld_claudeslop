import { levelOf, XP_REWARDS } from '../xp.js';

export function RecordSummary({ record, label }) {
  const l = levelOf(record.xp);
  return (
    <>
      <div className="rec-top"><b>Lv {l.level} {l.title}</b><span className="mut small">{label} · {record.xp} XP</span></div>
      <div className="xpbar" role="progressbar" aria-valuemin={0} aria-valuemax={l.need} aria-valuenow={l.into} aria-label={`Progress to level ${l.level + 1}`}>
        <i style={{ width: `${Math.round((100 * l.into) / l.need)}%` }} />
      </div>
      <div className="small mut">
        {l.need - l.into} XP to level {l.level + 1} · {record.games} game{record.games === 1 ? '' : 's'} · {record.wins} win{record.wins === 1 ? '' : 's'} · {record.lands} lands conquered · {record.coins} coins collected
      </div>
    </>
  );
}

/** Home-screen card: your level and progress, plus the best local players on this device. */
export function RecordCard({ record, label, leaderboard }) {
  return (
    <div className="rec" aria-live="polite">
      {record && record.games
        ? <RecordSummary record={record} label={label} />
        : <div className="small"><b>Earn XP every game:</b> +{XP_REWARDS.win} for a win, +{XP_REWARDS.land} per land conquered, +{XP_REWARDS.coin} per coin collected.</div>}
      {leaderboard.length > 0 && (
        <div className="small mut">Local games on this device: {leaderboard.map((x) => `${x.name} Lv ${levelOf(x.record.xp).level}`).join(' · ')}</div>
      )}
    </div>
  );
}
