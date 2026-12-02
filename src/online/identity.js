// This browser's player id and secret, kept in local storage.
const read = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
const randomHex = (bytes) => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('');

export function deviceIdentity() {
  let uid = read('cr_uid');
  if (!uid) { uid = 'g' + randomHex(6); write('cr_uid', uid); }
  let secret = read('cr_secret');
  if (!secret || secret.length < 24) { secret = randomHex(24); write('cr_secret', secret); }
  return { uid, secret };
}
