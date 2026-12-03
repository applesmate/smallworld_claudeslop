// XP records and name styles for the people on screen, and awarding XP once when a game ends.
import { useCallback, useEffect, useRef, useState } from 'react';
import { awardLocalGame, awardRemoteGame, fetchRemoteRecord, localRecord, localLeaderboard } from './profileStore.js';
import { publicAccounts } from '../account/accountApi.js';
import { nameStyleFor } from '../unlocks/unlocks.js';

export const gameIdFor = (modeId, code, game) => (game ? `${modeId === 'online' ? code : 'L'}:${game.seed}` : null);
const sameName = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();

/**
 * @param me       the id this browser plays as (account id when signed in)
 * @param account  the signed-in account, if any ({ uid, username, perks })
 */
export function useProfiles({ backend, me, account, modeId, code, game, onError }) {
  const db = backend && backend.db;
  const hasProfile = !!(db && (account || (backend && backend.account)));
  const [remote, setRemote] = useState({});
  const [publicInfo, setPublicInfo] = useState({});
  const [localVersion, setLocalVersion] = useState(0);
  const requested = useRef(new Set());
  const awarded = useRef(null);

  const fetchRecord = useCallback((uid, force = false) => {
    if (!db || !uid || (!force && requested.current.has(uid))) return;
    requested.current.add(uid);
    fetchRemoteRecord(db, uid).then((r) => setRemote((m) => ({ ...m, [uid]: r }))).catch(() => {});
  }, [db]);

  useEffect(() => { if (hasProfile) fetchRecord(me); }, [hasProfile, me, fetchRecord]);

  // Online: everyone's records, and the public account facts behind name colours.
  const seed = game && game.seed;
  useEffect(() => {
    if (modeId !== 'online' || !game) return;
    const humans = game.players.filter((p) => !p.bot).map((p) => p.uid);
    humans.forEach((uid) => fetchRecord(uid));
    const accounts = humans.filter((uid) => uid.startsWith('acc_') && !publicInfo[uid]);
    if (backend && backend.kind === 'http' && accounts.length) publicAccounts(accounts).then((info) => setPublicInfo((m) => ({ ...m, ...info }))).catch(() => {});
  }, [modeId, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  /** On a shared screen, the seat whose name matches the signed-in account plays for that account. */
  const accountSeat = useCallback((g) => (account && modeId === 'local' && g ? g.players.findIndex((p) => !p.bot && sameName(p.name, account.username)) : -1), [account, modeId]);

  const over = !!(game && game.over);
  useEffect(() => {
    if (!over) return;
    const gameId = gameIdFor(modeId, code, game);
    if (awarded.current === gameId) return;
    awarded.current = gameId;
    const credit = (seat) => awardRemoteGame(db, me, game, gameId, seat)
      .then((record) => {
        if (record) setRemote((m) => ({ ...m, [me]: record }));
        if (modeId === 'online') for (const p of game.players) if (!p.bot && p.uid !== me) setTimeout(() => fetchRecord(p.uid, true), 2500);
      })
      .catch((e) => { awarded.current = null; if (onError) onError('Could not save your XP: ' + (e && e.message ? e.message : e)); });
    if (modeId === 'local') {
      awardLocalGame(game, gameId);
      setLocalVersion((v) => v + 1);
      const seat = accountSeat(game);
      if (seat >= 0 && hasProfile) credit(seat);
      return;
    }
    if (hasProfile) credit(null);
  }, [over, seed]); // eslint-disable-line react-hooks/exhaustive-deps

  const recordFor = useCallback((p) => {
    if (!p || p.bot) return null;
    if (modeId === 'online') return remote[p.uid] || null;
    if (game && hasProfile && accountSeat(game) === game.players.indexOf(p)) return remote[me] || null;
    return localRecord(p.name);
  }, [modeId, remote, localVersion, game, hasProfile, accountSeat, me]); // eslint-disable-line react-hooks/exhaustive-deps

  const perksFor = useCallback((p) => {
    if (!p || p.bot) return null;
    if (modeId === 'online') return (publicInfo[p.uid] && publicInfo[p.uid].perks) || (account && p.uid === account.uid ? account.perks : null);
    return account && sameName(p.name, account.username) ? account.perks : null;
  }, [modeId, publicInfo, account]);

  const myRecord = hasProfile ? remote[me] || null : null;
  return {
    recordFor,
    perksFor,
    nameStyleFor: (p) => nameStyleFor(recordFor(p), perksFor(p)),
    myRecord,
    hasProfile,
    profileLabel: account ? `account ${account.username}` : (backend && backend.profileLabel) || 'your profile',
    leaderboard: localLeaderboard,
    localVersion,
    gameId: gameIdFor(modeId, code, game),
  };
}
