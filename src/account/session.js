// The signed-in session for this browser (Cloudflare accounts). Kept in local storage.
const KEY = 'cr_session';

export function loadSession() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.token && s.uid ? s : null; } catch (e) { return null; }
}
export function saveSession(session) {
  try { if (session) localStorage.setItem(KEY, JSON.stringify(session)); else localStorage.removeItem(KEY); } catch (e) { /* private mode */ }
}
/** Token sent with requests while signed in. */
export const sessionToken = () => { const s = loadSession(); return s ? s.token : null; };
