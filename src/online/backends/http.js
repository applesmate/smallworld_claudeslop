// Room storage on our own server (Cloudflare Pages Functions + D1, see /functions/api).
// Exposes the same small document API as the claude.ai database: doc(path).get/set/delete/onSnapshot
// and collection(path).onSnapshot, using polling.
const DOC_POLL_MS = 1200, LIST_POLL_MS = 2000, HIDDEN_SLOWDOWN = 5;

export function createHttpDb({ uid, secret, base = '/api' }) {
  const call = async (method, url, body) => {
    const res = await fetch(base + url, {
      method, cache: 'no-store',
      headers: { 'content-type': 'application/json', 'x-uid': uid, 'x-secret': secret },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = {};
    try { json = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) throw new Error(json.error || 'HTTP ' + res.status);
    return json;
  };
  const poll = (fn, ms) => {
    let stopped = false, timer;
    const run = async () => {
      if (stopped) return;
      try { await fn(); } catch (e) { /* reported through onError */ }
      if (!stopped) timer = setTimeout(run, typeof document !== 'undefined' && document.hidden ? ms * HIDDEN_SLOWDOWN : ms);
    };
    run();
    return () => { stopped = true; clearTimeout(timer); };
  };
  const q = (path) => '?path=' + encodeURIComponent(path);
  return {
    doc: (path) => ({
      get: async () => (await call('GET', '/doc' + q(path))).data ?? null,
      set: async (data) => { await call('PUT', '/doc' + q(path), data); },
      delete: async () => { await call('DELETE', '/doc' + q(path)); },
      onSnapshot(onData, onError) {
        let version = -1;
        return poll(async () => {
          try {
            const j = await call('GET', '/doc' + q(path) + '&since=' + version);
            if (!j.same && j.ver !== version) { version = j.ver; onData(j.data ?? null); }
          } catch (e) { if (onError) onError(e); throw e; }
        }, DOC_POLL_MS);
      },
    }),
    collection: (path) => ({
      onSnapshot(onData, onError) {
        let signature = '';
        return poll(async () => {
          try {
            const j = await call('GET', '/list' + q(path));
            const sig = JSON.stringify(j.items);
            if (sig !== signature) { signature = sig; onData((j.items || []).map((x) => x.data)); }
          } catch (e) { if (onError) onError(e); throw e; }
        }, LIST_POLL_MS);
      },
    }),
  };
}

export async function connectHttp(identity) {
  if (typeof location === 'undefined' || !/^https?:$/.test(location.protocol)) return null;
  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    const json = await res.json();
    if (!res.ok || !json.ok) return null;
  } catch (e) { return null; }
  return { kind: 'http', db: createHttpDb(identity), uid: identity.uid, account: true, profileLabel: 'your profile', shareHint: 'Share the room code with your friends.' };
}
