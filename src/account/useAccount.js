// Signing in and out. Accounts exist only on our own server (not inside claude.ai, which has its own accounts).
import { useCallback, useEffect, useState } from 'react';
import { loadSession, saveSession } from './session.js';
import * as api from './accountApi.js';

export function useAccount(backend) {
  const enabled = !!(backend && backend.kind === 'http');
  const [account, setAccount] = useState(() => loadSession());

  // Check a remembered session is still valid; refresh perks.
  useEffect(() => {
    if (!enabled || !account) return;
    api.whoAmI()
      .then((me) => { const next = { ...account, ...me }; saveSession(next); setAccount(next); })
      .catch((e) => { if (e.status === 401) { saveSession(null); setAccount(null); } });
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = (res) => { const session = { uid: res.uid, username: res.username, perks: res.perks || {}, token: res.token }; saveSession(session); setAccount(session); return session; };
  const register = useCallback(async (username, password) => start(await api.registerAccount(username, password)), []);
  const signIn = useCallback(async (username, password) => start(await api.signIn(username, password)), []);
  const signOut = useCallback(async () => { try { await api.signOut(); } catch (e) { /* already gone */ } saveSession(null); setAccount(null); }, []);
  const changePassword = useCallback((current, next) => api.changePassword(current, next), []);

  return { enabled, account: enabled ? account : null, register, signIn, signOut, changePassword };
}
