// Start screen: your name and record, online rooms, and local / vs-bots setup.
import { MapPreview } from '../land/components/MapPreview.jsx';
import { RecordCard } from '../xp/components/RecordCard.jsx';
import { OnlinePanel } from '../online/components/OnlinePanel.jsx';
import { LocalSetup } from '../modes/components/LocalSetup.jsx';
import { localRecord } from '../xp/profileStore.js';

export function HomeScreen({ name, setName, backend, profiles, lastCode, onCreateRoom, onJoinRoom, onStartLocal, onRules }) {
  const record = profiles.hasAccount ? profiles.myRecord : localRecord(name);
  const label = profiles.hasAccount ? profiles.profileLabel : 'on this device';
  return (
    <section className="home">
      <div className="homecard">
        <div className="hero">
          <MapPreview />
          <div className="tt">
            <h1>Crowded Realms</h1>
            <div>Too many peoples, too little land. Rise, conquer, fall into decline and rise again.</div>
          </div>
        </div>
        <div className="box">
          <div>
            <label htmlFor="name">Your name</label>
            <input id="name" maxLength={18} placeholder="e.g. Morgana" autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          {profiles.hasAccount && !record
            ? <div className="rec"><span className="small mut">Loading your record…</span></div>
            : <RecordCard record={record} label={label} leaderboard={profiles.leaderboard()} />}
          <div className="sep">Play online with a room code</div>
          <OnlinePanel backend={backend} lastCode={lastCode} onCreate={onCreateRoom} onJoin={onJoinRoom} />
          <div className="sep">Or play on this screen — friends, bots or both</div>
          <LocalSetup firstName={name.trim()} onStart={onStartLocal} />
          <button className="sm" onClick={onRules}>How to play · races · powers</button>
        </div>
      </div>
    </section>
  );
}
