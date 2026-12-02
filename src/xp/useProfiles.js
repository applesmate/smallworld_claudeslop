// XP records for the people on screen, and awarding XP once when a game ends.
import { useCallback, useEffect, useRef, useState } from 'react';
import { awardLocalGame, awardRemoteGame, fetchRemoteRecord, localRecord, localLeaderboard } from './profileStore.js';

export const gameIdFor = (modeId, code, game) => (game ? `${modeId === 'online' ? code : 'L'}:${game.seed}` : null);

export function useProfiles({ backend, modeId, code, game, onError }) {
  const db = backend && backend.db, me = backend && backend.uid, hasAccount = !!(backend && backend.account && db);
  const [remote, setRemote] = useState({});
  const [localVersion, setLocalVersion] = useState(0);
  const requested = useRef(new Set());
  const awarded = useRef(null);

  const fetchRecord = useCallback((uid, force = false) => {
    if (!db || !uid || (!force && requested.current.has(uid))) return;
    requested.current.add(uid);
    fetchRemoteRecord(db, uid).then((r) => setRemote((m) => ({ ...m, [uid]: r }))).catch(() => {});
  }, [db]);

  useEffect(() => { if (hasAccount) fetchRecord(me); }, [hasAccount, me, fetchRecord]);

  const seed = game && game.seed;
  useEffect(() => {
    if (modeId !== 'online' || !game) return;
    for (const p of game.players) if (!p.bot) fetchRecord(p.uid);
  }, [modeId, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const over = !!(game && game.over);
  useEffect(() => {
    if (!over) return;
    const gameId = gameIdFor(modeId, code, game);
    if (awarded.current === gameId) return;
    awarded.current = gameId;
    if (modeId === 'local') { awardLocalGame(game, gameId); setLocalVersion((v) => v + 1); return; }
    if (!hasAccount) return;
    awardRemoteGame(db, me, game, gameId)
      .then((record) => {
        if (record) setRemote((m) => ({ ...m, [me]: record }));
        for (const p of game.players) if (!p.bot && p.uid !== me) setTimeout(() => fetchRecord(p.uid, true), 2500);
      })
      .catch((e) => { awarded.current = null; if (onError) onError('Could not save your XP: ' + (e && e.message ? e.message : e)); });
  }, [over, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const recordFor = useCallback((p) => {
    if (!p || p.bot) return null;
    return modeId === 'online' ? remote[p.uid] || null : localRecord(p.name);
  }, [modeId, remote, localVersion]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    recordFor,
    myRecord: hasAccount ? remote[me] || null : null,
    hasAccount,
    profileLabel: (backend && backend.profileLabel) || 'your profile',
    leaderboard: localLeaderboard,
    localVersion,
    gameId: gameIdFor(modeId, code, game),
  };
}
