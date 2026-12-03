// Top level: which screen is showing, the chosen game mode, the online room, and the signed-in player.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { newGame } from '../core/state.js';
import { modeFor } from '../modes/index.js';
import { defaultOptions } from '../modes/components/GameOptions.jsx';
import { connectBackend } from '../online/backends/index.js';
import * as rooms from '../online/roomService.js';
import { useRoom } from '../online/useRoom.js';
import { LobbyScreen } from '../online/components/LobbyScreen.jsx';
import { useBotRunner } from '../bots/useBotRunner.js';
import { useProfiles } from '../xp/useProfiles.js';
import { localRecord } from '../xp/profileStore.js';
import { useAccount } from '../account/useAccount.js';
import { unlocksFor, allowedOptions } from '../unlocks/unlocks.js';
import { ReferenceModal } from '../components/ReferenceModal.jsx';
import { Toasts, useToasts } from '../components/Toasts.jsx';
import { useGame } from './useGame.js';
import { HomeScreen } from './HomeScreen.jsx';
import { GameScreen } from './GameScreen.jsx';
import { savedName, saveName, lastRoom, rememberRoom, savedSkin, saveSkin } from './preferences.js';

const newSeed = () => Math.floor(Math.random() * 1e9);

export default function App() {
  const [backend, setBackend] = useState(null);
  const [screen, setScreen] = useState('home');
  const [modeId, setModeId] = useState('local');
  const [code, setCode] = useState(null);
  const [room, setRoom] = useState(null);
  const [seats, setSeats] = useState([]);
  const [name, setNameState] = useState(savedName);
  const [skinChoice, setSkinChoice] = useState(savedSkin);
  const [speed, setSpeed] = useState(450);
  const [showRules, setShowRules] = useState(false);
  const { toasts, toast } = useToasts();

  useEffect(() => { connectBackend().then(setBackend); }, []);
  const accounts = useAccount(backend);
  const account = accounts.account;
  const setName = (v) => { setNameState(v); saveName(v); };
  const db = backend && backend.db;
  const me = account ? account.uid : backend ? backend.uid : null;
  const mode = modeFor(modeId);
  const session = useMemo(() => ({ me, code, room }), [me, code, room]);

  const saver = useMemo(() => (db ? rooms.makeGameSaver(db, (e) => toast('Sync failed: ' + (e.message || e))) : null), [db, toast]);
  const onCommit = useCallback((g) => { if (modeId === 'online' && saver && room) saver(room, g); }, [modeId, saver, room]);
  const controller = useGame({ mode, session, onCommit, onMessage: toast });
  const profiles = useProfiles({ backend, me, account, modeId, code, game: controller.game, onError: toast });

  // Your progress decides what you've unlocked.
  const record = profiles.hasProfile ? profiles.myRecord : localRecord(name);
  const unlocks = useMemo(() => unlocksFor(record, account && account.perks), [record, account]);
  const mySkin = unlocks.skins.includes(skinChoice) ? skinChoice : 'classic';
  const displayName = ((account ? account.username : name).trim() || 'Ruler').slice(0, 18);

  const onStuck = useCallback(() => toast('A bot got stuck — skipping its move'), [toast]);
  useBotRunner({ game: controller.game, drivesBots: controller.drivesBots, delay: speed, stepBot: controller.stepBot, onStuck });

  const leave = useCallback(() => {
    setCode(null); setRoom(null); setSeats([]); setModeId('local');
    controller.clear();
    setScreen('home');
  }, [controller]);

  useRoom({
    db, code: modeId === 'online' ? code : null,
    onRoom: (r) => {
      if (!r) { toast('This room no longer exists'); leave(); return; }
      setRoom(r);
      if (r.status === 'lobby') { setScreen('lobby'); return; }
      const g = rooms.readGame(r);
      if (g) { controller.load(g); setScreen('game'); }
    },
    onSeats: setSeats,
    onError: toast,
  });

  const joinByCode = async (raw) => {
    const c = rooms.normaliseCode(raw);
    if (c.length < 4) { toast('Enter the room code'); return; }
    try {
      const r = await rooms.joinRoom(db, c, me, displayName, mySkin);
      if (!r) { toast('No room with code ' + c); return; }
      rememberRoom(c);
      setModeId('online'); setCode(c); setRoom(r);
      setScreen(r.status === 'lobby' ? 'lobby' : 'game');
      const g = rooms.readGame(r);
      if (g) controller.load(g);
    } catch (e) { toast('Could not join: ' + (e.message || e)); }
  };
  const createRoom = async () => {
    try { await joinByCode(await rooms.createRoom(db, me)); } catch (e) { toast('Could not create a room: ' + (e.message || e)); }
  };
  const startLocal = (players, options) => {
    setModeId('local'); setCode(null); setRoom(null);
    controller.start(newGame(players, newSeed(), allowedOptions(options, unlocks)));
    setScreen('game');
  };
  const chooseSkin = (skin) => {
    setSkinChoice(skin); saveSkin(skin);
    const seat = seats.find((s) => s.uid === me);
    if (screen === 'lobby' && seat && db) rooms.updateSeat(db, code, { ...seat, skin }).catch((e) => toast(e.message || e));
  };

  const lineup = room ? rooms.lineup(room, seats) : [];
  const humansSeated = lineup.filter((p) => !p.bot).length;
  const roomOptions = (room && room.options) || defaultOptions();

  return (
    <>
      {screen === 'home' && (
        <HomeScreen name={name} setName={setName} backend={backend} profiles={profiles} accounts={accounts} record={record} unlocks={unlocks}
          mySkin={mySkin} setMySkin={chooseSkin} lastCode={lastRoom()} toast={toast}
          onCreateRoom={createRoom} onJoinRoom={joinByCode} onStartLocal={startLocal} onRules={() => setShowRules(true)} />
      )}
      {screen === 'lobby' && room && (
        <LobbyScreen code={code} players={lineup} spectators={Math.max(0, seats.length - humansSeated)}
          isHost={room.host === me} hostUid={room.host} me={me}
          options={roomOptions} unlocks={unlocks} mySkin={mySkin} onSkin={chooseSkin}
          nameStyleFor={(p) => profiles.nameStyleFor(p)}
          onOptions={(opts) => rooms.setRoomOptions(db, room, { ...allowedOptions(opts, unlocks), mapSeed: opts.mapSeed }).catch((e) => toast(e.message || e))}
          onAddBot={(level) => rooms.addBot(db, room, seats, level).catch((e) => toast(e.message || e))}
          onRemoveBot={(id) => rooms.removeBot(db, room, id).catch((e) => toast(e.message || e))}
          onStart={async () => {
            const g = newGame(lineup, newSeed(), allowedOptions(roomOptions, unlocks));
            try { await rooms.saveGame(db, room, g); controller.load(g); setScreen('game'); } catch (e) { toast('Could not start: ' + (e.message || e)); }
          }}
          onLeave={async () => { try { await rooms.leaveSeat(db, code, me); } catch (e) { /* already gone */ } rememberRoom(null); leave(); }}
          onCopy={async () => { try { await navigator.clipboard.writeText(code); toast('Code copied'); } catch (e) { toast('Copy failed — the code is ' + code); } }} />
      )}
      {screen === 'game' && controller.game && (
        <GameScreen controller={controller} mode={mode} session={session} profiles={profiles} speed={speed} onSpeed={setSpeed}
          onRules={() => setShowRules(true)}
          onLeave={() => { if (modeId === 'online' && !controller.game.over) toast('You can rejoin with code ' + code); leave(); }} toast={toast} />
      )}
      {showRules && <ReferenceModal onClose={() => setShowRules(false)} profileLabel={profiles.profileLabel} />}
      <Toasts toasts={toasts} />
    </>
  );
}
