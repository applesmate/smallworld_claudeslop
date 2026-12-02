// Create a room, join one by code, or rejoin the last room.
import { useState } from 'react';

export function OnlinePanel({ backend, lastCode, onCreate, onJoin }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const ready = backend && backend.db;
  const run = async (fn) => { setBusy(true); try { await fn(); } finally { setBusy(false); } };
  const status = !backend ? 'Connecting to the room service…'
    : ready ? `Room service ready. ${backend.shareHint}`
      : 'Online rooms are unavailable right now. Pass-and-play still works.';
  return (
    <>
      <div className="row"><button className="pri" disabled={!ready || busy} onClick={() => run(onCreate)}>Create a room</button></div>
      <form className="row" onSubmit={(e) => { e.preventDefault(); run(() => onJoin(code)); }}>
        <input className="code-input" maxLength={6} placeholder="Room code" aria-label="Room code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button disabled={!ready || busy}>Join</button>
      </form>
      {ready && lastCode && <div className="row"><button disabled={busy} onClick={() => run(() => onJoin(lastCode))}>Rejoin room {lastCode}</button></div>}
      <div className="small mut">{status}</div>
    </>
  );
}
