import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/core/state.js';
import { generateMap } from '../src/land/generateMap.js';
import { REGIONS_BY_PLAYERS } from '../src/core/constants.js';
import { MARKER_FIELDS } from '../src/core/regions.js';
import { allMarkers } from '../src/core/abilities.js';
import { RACES, RACE } from '../src/races/index.js';
import { POWERS } from '../src/powers/index.js';
import { tokensOf } from '../src/core/queries.js';
import { xpFor, levelOf } from '../src/xp/xp.js';
import { randomStep } from './helpers/randomPlayer.js';

const players = (n) => Array.from({ length: n }, (_, i) => ({ uid: 'p' + i, name: 'P' + i }));

test('14 races and 20 powers are registered with unique ids', () => {
  assert.equal(RACES.length, 14);
  assert.equal(POWERS.length, 20);
  assert.equal(new Set(RACES.map((r) => r.id)).size, 14);
  assert.equal(new Set(POWERS.map((p) => p.id)).size, 20);
  for (const x of [...RACES, ...POWERS]) assert.ok(x.icon && x.description && x.tokens > 0, x.id);
});

test('every board marker declared by a race or power is a known region field', () => {
  for (const m of allMarkers()) assert.ok(MARKER_FIELDS.includes(m.field), m.field);
  assert.deepEqual([...new Set(allMarkers().map((m) => m.field))].sort(), [...MARKER_FIELDS].sort());
});

test('maps have the right number of connected regions for each player count', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    const map = generateMap(n, 1234 + n);
    assert.equal(map.n, REGIONS_BY_PLAYERS[n]);
    assert.equal(map.paths.length, map.n);
    assert.ok(map.paths.every((d) => d.startsWith('M') && d.endsWith('Z')));
    assert.ok(map.terrain.includes('sea') && map.terrain.includes('lake'));
    assert.ok(map.adj.every((list) => list.length > 0));
  }
});

test('maps are deterministic for a seed', () => {
  assert.deepEqual(generateMap(3, 99).terrain, generateMap(3, 99).terrain);
});

test('random legal play finishes games for 2–6 players without breaking any rule', () => {
  for (const n of [2, 3, 4, 5, 6]) {
    for (let k = 0; k < 12; k++) {
      const g = newGame(players(n), 1000 * n + k);
      let steps = 0;
      while (!g.over) {
        assert.ok(++steps < 20000, 'game should end');
        randomStep(g);
        for (const region of g.regions) {
          if (region.owner) { assert.ok(g.combos[region.owner], 'region owned by a live combo'); assert.ok(region.tokens >= 1); }
          else assert.equal(region.tokens, 0);
        }
        for (const c of Object.values(g.combos)) {
          assert.ok(c.hand >= 0);
          assert.ok(tokensOf(g, c.id) <= RACE[c.race].maxTokens + (g.phase === 'conquer' ? 4 : 0), `${c.race} over its token limit`);
        }
        for (const p of g.players) { assert.ok(p.coins >= 0); assert.ok(p.declined.length <= 2); }
      }
      assert.equal(g.turn, g.maxTurns + 1);
      JSON.parse(JSON.stringify(g));
    }
  }
});

test('XP counts wins, lands and coins; levels climb', () => {
  const g = newGame(players(2), 7);
  while (!g.over) randomStep(g);
  const xs = g.players.map((p, i) => xpFor(g, i));
  assert.ok(xs.some((x) => x.won));
  for (const [i, x] of xs.entries()) {
    assert.equal(x.lands, g.players[i].conquered);
    assert.equal(x.total, x.win + x.lands * 5 + x.coins);
  }
  assert.equal(levelOf(0).level, 1);
  assert.equal(levelOf(200).level, 2);
  assert.equal(levelOf(499).level, 2);
  assert.equal(levelOf(500).level, 3);
});
