// Start screen: your account and progress, online rooms, and local / vs-bots setup.
import { useState } from 'react';
import { MapPreview } from '../land/components/MapPreview.jsx';
import { RecordCard } from '../xp/components/RecordCard.jsx';
import { OnlinePanel } from '../online/components/OnlinePanel.jsx';
import { LocalSetup } from '../modes/components/LocalSetup.jsx';
import { AccountPanel } from '../account/components/AccountPanel.jsx';
import { UnlockList } from '../unlocks/components/UnlockList.jsx';
import { SkinPicker } from '../unlocks/components/SkinPicker.jsx';
import { PlayerName } from '../unlocks/components/PlayerName.jsx';
import { nameStyleFor } from '../unlocks/unlocks.js';

export function HomeScreen({ name, setName, backend, profiles, accounts, record, unlocks, mySkin, setMySkin, lastCode, onCreateRoom, onJoinRoom, onStartLocal, onRules, toast }) {
  const [showUnlocks, setShowUnlocks] = useState(false);
  const account = accounts.account;
  const label = account ? `account ${account.username}` : profiles.hasProfile ? profiles.profileLabel : 'on this device';
  const style = nameStyleFor(record, account && account.perks);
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
          {account ? (
            <div className="hello">Playing as <b><PlayerName name={account.username} style={style} /></b></div>
          ) : (
            <div>
              <label htmlFor="name">Your name</label>
              <input id="name" maxLength={18} placeholder="e.g. Morgana" autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <AccountPanel accounts={accounts} onSignedIn={(session) => setName(session.username)} toast={toast} />
          {(profiles.hasProfile && !record)
            ? <div className="rec"><span className="small mut">Loading your record…</span></div>
            : <RecordCard record={record} label={label} leaderboard={profiles.leaderboard()} />}
          <div className="row">
            <button className="sm" onClick={() => setShowUnlocks((v) => !v)} aria-expanded={showUnlocks}>{showUnlocks ? 'Hide unlocks' : `Unlocks${unlocks.all ? ' · all unlocked' : ` · level ${unlocks.level}`}`}</button>
          </div>
          {showUnlocks && (
            <>
              <UnlockList unlocks={unlocks} />
              <div className="small mut">Your token skin</div>
              <SkinPicker unlocked={unlocks.skins} value={mySkin} onChange={setMySkin} />
            </>
          )}
          <div className="sep">Play online with a room code</div>
          <OnlinePanel backend={backend} lastCode={lastCode} onCreate={onCreateRoom} onJoin={onJoinRoom} />
          <div className="sep">Or play on this screen — friends, bots or both</div>
          <LocalSetup key={`${name}|${mySkin}|${unlocks.level}|${unlocks.all}`} firstName={name.trim()} unlocks={unlocks} mySkin={mySkin} onStart={onStartLocal} />
          <button className="sm" onClick={onRules}>How to play · races · powers</button>
        </div>
      </div>
    </section>
  );
}
