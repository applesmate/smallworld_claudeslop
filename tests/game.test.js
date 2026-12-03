import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/core/state.js';
import { generateMap } from '../src/land/generateMap.js';
import { REGIONS_BY_PLAYERS } from '../src/core/constants.js';
import { MARKER_FIELDS } from '../src/core/regions.js';
import { allMarkers } from '../src/core/abilities.js';
import { RACES, RACE, BASE_RACES } from '../src/races/index.js';
import { POWERS, BASE_POWERS } from '../src/powers/index.js';
import { EXPANSIONS, EXPANSION } from '../src/expansions/index.js';
import { MAP_STYLES } from '../src/land/mapStyles.js';
import { getMap } from '../src/land/mapCache.js';
import { tokensOf } from '../src/core/queries.js';
import { xpFor, levelOf } from '../src/xp/xp.js';
import { randomStep } from './helpers/randomPlayer.js';

const players = (n) => Array.from({ length: n }, (_, i) => ({ uid: 'p' + i, name: 'P' + i }));

test('14 base races and 20 base powers, plus expansions, with unique ids', () => {
  assert.equal(BASE_RACES.length, 14);
  assert.equal(BASE_POWERS.length, 20);
  assert.equal(new Set(RACES.map((r) => r.id)).size, RACES.length);
  assert.equal(new Set(POWERS.map((p) => p.id)).size, POWERS.length);
  for (const x of [...RACES, ...POWERS]) if (x.pack) assert.ok(EXPANSION[x.pack], `${x.id} names a real pack`);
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
          assert.ok(tokensOf(g, c.id) <= RACE[c.race].maxTokens + (g.turnState.borrowed || 0), `${c.race} over its token limit`);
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

test('every expansion pack and map style plays complete games', () => {
  const allPacks = EXPANSIONS.map((x) => x.id);
  for (const style of Object.keys(MAP_STYLES)) {
    for (const n of [2, 4, 6]) {
      const g = newGame(players(n), 31 * n + style.length, { packs: allPacks, mapStyle: style, randomMap: true, mapSeed: 900 + n });
      assert.equal(getMap(g).style, style);
      let steps = 0;
      while (!g.over) {
        assert.ok(++steps < 20000);
        randomStep(g);
        for (const region of g.regions) if (region.owner) assert.ok(g.combos[region.owner] && region.tokens >= 1);
        for (const c of Object.values(g.combos)) assert.ok(c.hand >= 0 && tokensOf(g, c.id) <= RACE[c.race].maxTokens + (g.turnState.borrowed || 0), c.race);
        for (const p of g.players) assert.ok(p.coins >= 0);
      }
    }
  }
});

test('expansion races and powers only appear when their pack is in play', () => {
  const base = newGame(players(3), 5);
  const ids = [...base.raceDeck, ...base.market.map((m) => m.race)];
  assert.ok(ids.every((id) => !RACE[id].pack));
  const withPacks = newGame(players(3), 5, { packs: ['borderlands', 'omens'] });
  const all = [...withPacks.raceDeck, ...withPacks.market.map((m) => m.race)];
  assert.ok(all.includes('witches') && all.includes('centaurs') && !all.includes('tribefolk'));
});

test('standard maps are fixed; random maps follow their seed; styles change terrain', () => {
  assert.equal(newGame(players(3), 1).mapSeed, newGame(players(3), 2).mapSeed);
  assert.notEqual(newGame(players(3), 1, { randomMap: true, mapSeed: 11 }).mapSeed, newGame(players(3), 1, { randomMap: true, mapSeed: 12 }).mapSeed);
  const water = (style) => generateMap(4, 77, style).terrain.filter((t) => t === 'sea' || t === 'lake').length;
  assert.ok(water('archipelago') > water('classic'));
  const mountains = (style) => generateMap(4, 77, style).terrain.filter((t) => t === 'mount').length;
  assert.ok(mountains('highlands') > mountains('classic'));
});

test('the lost tribes uprising doubles tribes and reclaims land', () => {
  const g = newGame(players(2), 9, { packs: ['uprising'] });
  assert.ok(g.regions.some((r) => r.lostTribe === 2));
  assert.ok(g.regions.every((r) => r.lostTribe !== 1));
});
