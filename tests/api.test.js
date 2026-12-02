import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/api/[[path]].js';
import { memoryD1 } from './helpers/d1.js';

const DB = memoryD1();
const alice = { uid: 'alice1', secret: 'a'.repeat(32) };
const bob = { uid: 'bob1', secret: 'b'.repeat(32) };
const impostor = { uid: 'alice1', secret: 'x'.repeat(32) };

async function call(who, method, route, path, body) {
  const url = `http://x/api/${route}${path ? '?path=' + encodeURIComponent(path) : ''}`;
  const headers = who ? { 'x-uid': who.uid, 'x-secret': who.secret, 'content-type': 'application/json' } : {};
  const request = new Request(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const res = await onRequest({ request, env: { DB }, params: { path: [route] } });
  return { status: res.status, json: await res.json() };
}
const doc = (who, method, path, body) => call(who, method, 'doc', path, body);

test('room, seat and profile permissions', async () => {
  assert.equal((await call(null, 'GET', 'health')).json.ok, true);
  assert.equal((await doc(alice, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'bob1' })).status, 403, 'cannot host for someone else');
  assert.equal((await doc(alice, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'alice1', status: 'lobby' })).status, 200);
  assert.equal((await doc(null, 'GET', 'rooms/ABCDE')).json.data.host, 'alice1');
  assert.equal((await doc(bob, 'PUT', 'rooms/ABCDE/seats/bob1', { uid: 'bob1', name: 'Bob', at: 2 })).status, 200);
  assert.equal((await doc(bob, 'PUT', 'rooms/ABCDE/seats/alice1', { uid: 'alice1' })).status, 403, 'seat belongs to its player');
  assert.equal((await doc(bob, 'PUT', 'rooms/NOPE1/seats/bob1', { uid: 'bob1' })).status, 404);
  assert.equal((await call(null, 'GET', 'list', 'rooms/ABCDE/seats')).json.items.length, 1);
  assert.equal((await doc(bob, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'alice1', bots: [] })).status, 403, 'outsiders cannot edit');
  const state = JSON.stringify({ players: [{ uid: 'alice1' }, { uid: 'bob1' }, { uid: 'bot-1', bot: 'hard' }] });
  assert.equal((await doc(alice, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'alice1', status: 'playing', state })).status, 200);
  assert.equal((await doc(bob, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'alice1', status: 'playing', state })).status, 200, 'players can write');
  assert.equal((await doc(bob, 'PUT', 'rooms/ABCDE', { code: 'ABCDE', host: 'bob1', state })).status, 403, 'host is fixed');
  assert.equal((await doc(impostor, 'PUT', 'profiles/alice1', { xp: 9999 })).status, 401, 'wrong secret');
  assert.equal((await doc(alice, 'PUT', 'profiles/alice1', { xp: 120 })).status, 200);
  assert.equal((await doc(bob, 'PUT', 'profiles/alice1', { xp: 0 })).status, 403);
  const profile = await doc(null, 'GET', 'profiles/alice1');
  assert.equal(profile.json.data.xp, 120);
  const unchanged = await onRequest({ request: new Request(`http://x/api/doc?path=profiles/alice1&since=${profile.json.ver}`), env: { DB }, params: { path: ['doc'] } });
  assert.equal((await unchanged.json()).same, true, 'polling with the current version returns "same"');
  assert.equal((await doc(alice, 'DELETE', 'rooms/ABCDE')).status, 403);
  assert.equal((await doc(bob, 'DELETE', 'rooms/ABCDE/seats/bob1')).status, 200);
  assert.equal((await doc(alice, 'PUT', '../etc', { a: 1 })).status, 400);
});
