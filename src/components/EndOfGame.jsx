import { XpTable } from '../xp/components/XpTable.jsx';
import { RecordSummary } from '../xp/components/RecordCard.jsx';

export function EndOfGame({ game, recordFor, nameStyleFor, gameId, myRecord, profileLabel, onNewGame }) {
  const best = Math.max(...game.players.map((p) => p.coins));
  const winners = game.players.filter((p) => p.coins === best);
  return (
    <>
      <h3>The age has ended</h3>
      <p className="flush-top"><b>{winners.map((p) => p.name).join(' & ')}</b> win{winners.length > 1 ? '' : 's'} with {best} coins.</p>
      <XpTable game={game} recordFor={recordFor} nameStyleFor={nameStyleFor} gameId={gameId} />
      {myRecord && myRecord.seen.includes(gameId) && <div className="rec gap-above"><RecordSummary record={myRecord} label={profileLabel} /></div>}
      <div className="acts"><button className="pri" onClick={onNewGame}>New game</button></div>
    </>
  );
}
