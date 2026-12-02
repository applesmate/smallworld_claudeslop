import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame } from '../src/core/state.js';
import { botStep } from '../src/bots/index.js';

function play(levels, seed) {
  const g = newGame(levels.map((bot, i) => ({ uid: 'b' + i, name: bot + i, bot })), seed);
  let steps = 0;
  while (!g.over) {
    assert.ok(botStep(g), `bot stuck in phase ${g.phase}`);
    assert.ok(++steps < 8000, 'game should end');
  }
  return g.players.map((p) => p.coins);
}

function winShare(levels, who, games) {
  let wins = 0;
  for (let k = 0; k < games; k++) {
    const seats = levels.map((_, i) => levels[(i + k) % levels.length]);
    const coins = play(seats, 500 + k * 7);
    const best = Math.max(...coins);
    seats.forEach((lv, i) => { if (lv === who && coins[i] === best) wins++; });
  }
  return wins / games;
}

test('bots of every level finish games for 2–6 players', () => {
  for (const levels of [['easy', 'hard'], ['medium', 'easy', 'hard'], ['hard', 'hard', 'hard', 'hard'], ['easy', 'medium', 'hard', 'easy', 'medium'], ['hard', 'medium', 'easy', 'hard', 'medium', 'easy']]) {
    play(levels, 42);
  }
});

test('hard beats easy one-on-one most of the time', () => {
  assert.ok(winShare(['hard', 'easy'], 'hard', 60) >= 0.85);
});

test('hard beats medium one-on-one more often than not', () => {
  assert.ok(winShare(['hard', 'medium'], 'hard', 80) >= 0.6);
});

test('medium beats easy one-on-one most of the time', () => {
  assert.ok(winShare(['medium', 'easy'], 'medium', 60) >= 0.7);
});
