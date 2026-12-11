import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handleApi } from '../worker/api.js';
import { hashPassword, randomHex } from '../worker/crypto.js';
import { RESERVED_ACCOUNTS, isConfigured } from '../worker/reserved.js';
import { memoryD1 } from './helpers/d1.js';

const env = { DB: memoryD1() };
const device = { 'x-uid': 'gdevice1', 'x-secret': 'd'.repeat(40) };

async function call(method, route, body, headers = {}, environment = env) {
  const res = await handleApi(new Request('http://x/api/' + route, { method, headers: { 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined }), environment);
  return { status: res.status, json: await res.json() };
}

test('register, sign in, sign out and keep progress', async () => {
  // An anonymous browser earns some XP first.
  assert.equal((await call('PUT', 'doc?path=profiles/gdevice1', { xp: 240, games: 2 }, device)).status, 200);
  const reg = await call('POST', 'account/register', { username: 'Morgana', password: 'hunter22!' }, device);
  assert.equal(reg.status, 200);
  assert.ok(reg.json.uid.startsWith('acc_') && reg.json.token);
  // The anonymous XP moved into the account.
  assert.equal((await call('GET', `doc?path=profiles/${reg.json.uid}`)).json.data.xp, 240);
  assert.equal((await call('POST', 'account/register', { username: 'morgana', password: 'whatever1' })).status, 409, 'names are unique, any case');
  assert.equal((await call('POST', 'account/register', { username: 'ab', password: 'longenough' })).status, 400);
  assert.equal((await call('POST', 'account/register', { username: 'Valid', password: 'short' })).status, 400);

  const session = { 'x-session': reg.json.token };
  assert.equal((await call('GET', 'account/me', null, session)).json.username, 'Morgana');
  assert.equal((await call('PUT', `doc?path=profiles/${reg.json.uid}`, { xp: 300 }, session)).status, 200, 'signed-in player writes own profile');
  assert.equal((await call('PUT', 'doc?path=profiles/gdevice1', { xp: 1 }, session)).status, 403, 'not someone else’s');

  const login = await call('POST', 'account/login', { username: 'MORGANA', password: 'hunter22!' });
  assert.equal(login.status, 200);
  assert.equal(login.json.uid, reg.json.uid);
  assert.equal((await call('POST', 'account/login', { username: 'Morgana', password: 'nope' })).status, 401);

  assert.equal((await call('POST', 'account/logout', null, session)).status, 200);
  assert.equal((await call('GET', 'account/me', null, session)).status, 401, 'session ended');
});

test('anonymous ids cannot pose as accounts', async () => {
  const fake = { 'x-uid': 'acc_1234567890', 'x-secret': 'f'.repeat(40) };
  assert.equal((await call('PUT', 'doc?path=profiles/acc_1234567890', { xp: 9999 }, fake)).status, 401);
});

test('too many wrong passwords lock the account for a while', async () => {
  await call('POST', 'account/register', { username: 'Locky', password: 'correct-horse' });
  for (let i = 0; i < 8; i++) await call('POST', 'account/login', { username: 'Locky', password: 'wrong' + i });
  assert.equal((await call('POST', 'account/login', { username: 'Locky', password: 'correct-horse' })).status, 429);
});

test('the built-in reserved accounts hold placeholders, not password data', async () => {
  const dkc = RESERVED_ACCOUNTS.dkc;
  assert.equal(dkc.username, 'DKC');
  assert.equal(isConfigured(dkc), false, 'salt and hash are placeholders');
  assert.equal(dkc.password, undefined);
  assert.equal(dkc.perks.unlockAll, true);
  assert.match(dkc.perks.nameColor, /^#[0-9a-f]{6}$/i);
  // Still reserved, and no password opens it until real values are configured.
  const fresh = { DB: memoryD1() };
  assert.equal((await call('POST', 'account/register', { username: 'DKC', password: 'anything123' }, {}, fresh)).status, 409);
  assert.equal((await call('POST', 'account/login', { username: 'DKC', password: 'anything123' }, {}, fresh)).status, 401);
});

test('a reserved account opens with its password, unlocks everything, and can change password', async () => {
  // A throwaway reserved account, so no real password appears in the tests.
  const password = 'test-' + randomHex(6), salt = randomHex(16);
  const reservedEnv = {
    DB: memoryD1(),
    RESERVED_ACCOUNTS: JSON.stringify({ tester: { username: 'Tester', salt, hash: await hashPassword(password, salt), iterations: 100000, perks: { unlockAll: true, nameColor: '#b026d9', title: 'Legend' } } }),
  };
  const run = (m, r, b, h) => call(m, r, b, h, reservedEnv);
  assert.equal((await run('POST', 'account/register', { username: 'tester', password: 'anything123' })).status, 409, 'reserved names cannot be registered');
  assert.equal((await run('POST', 'account/login', { username: 'Tester', password: 'not-it-123' })).status, 401);
  const ok = await run('POST', 'account/login', { username: 'tester', password });
  assert.equal(ok.status, 200);
  assert.equal(ok.json.username, 'Tester');
  assert.equal(ok.json.perks.unlockAll, true);
  const pub = await run('GET', `account/public?uids=${ok.json.uid}`);
  assert.equal(pub.json.accounts[ok.json.uid].perks.nameColor, '#b026d9');
  assert.equal(pub.json.accounts[ok.json.uid].token, undefined, 'no secrets in public info');

  const session = { 'x-session': ok.json.token };
  assert.equal((await run('POST', 'account/password', { current: 'wrong-one', next: 'brand-new-pass' }, session)).status, 401);
  assert.equal((await run('POST', 'account/password', { current: password, next: 'brand-new-pass' }, session)).status, 200);
  assert.equal((await run('POST', 'account/login', { username: 'Tester', password: 'brand-new-pass' })).json.perks.unlockAll, true);
  assert.equal((await run('POST', 'account/login', { username: 'Tester', password })).status, 401, 'old password no longer works');
});
