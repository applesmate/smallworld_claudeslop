// Calls to the account service in /worker/accounts.js.
import { sessionToken } from './session.js';
import { deviceIdentity } from '../online/identity.js';

async function call(method, path, body) {
  const token = sessionToken(), device = deviceIdentity();
  const headers = { 'content-type': 'application/json', ...(token ? { 'x-session': token } : { 'x-uid': device.uid, 'x-secret': device.secret }) };
  const res = await fetch('/api/account/' + path, { method, headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined });
  let json = {};
  try { json = await res.json(); } catch (e) { /* empty */ }
  if (!res.ok) { const err = new Error(json.error || 'HTTP ' + res.status); err.status = res.status; throw err; }
  return json;
}

export const registerAccount = (username, password) => call('POST', 'register', { username, password });
export const signIn = (username, password) => call('POST', 'login', { username, password });
export const signOut = () => call('POST', 'logout');
export const whoAmI = () => call('GET', 'me');
export const changePassword = (current, next) => call('POST', 'password', { current, next });
export const publicAccounts = (uids) => call('GET', 'public?uids=' + encodeURIComponent(uids.join(','))).then((j) => j.accounts || {});
