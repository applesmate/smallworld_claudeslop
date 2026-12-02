import { XP_REWARDS, levelThresholds } from '../xp.js';

export function XpReference({ profileLabel }) {
  return (
    <>
      <p>Every finished game earns experience that carries over to the next: <b>+{XP_REWARDS.win}</b> for winning (shared on a tie), <b>+{XP_REWARDS.land}</b> for each land you conquer (sorcery counts) and <b>+{XP_REWARDS.coin}</b> for each coin you collect from scoring and from coins left on a race you hire. Bots don't earn XP.</p>
      <p>Online, XP is saved to {profileLabel} and other players can see your level; only you can change it. In local games it is saved on this device under each player's name.</p>
      <table className="xpt narrow">
        <thead><tr><th>Level</th><th>Title</th><th>Total XP</th></tr></thead>
        <tbody>{levelThresholds().map((l) => <tr key={l.level}><td>Lv {l.level}</td><td>{l.title}</td><td>{l.xp} XP</td></tr>)}</tbody>
      </table>
    </>
  );
}
