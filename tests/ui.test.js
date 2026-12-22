import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moveChips } from '../public/js/ui/chips.js';
import { shuffle, seededRandom } from '../public/js/game/rng.js';

test('chips move from the top of a stack, and the rest stay put', () => {
  const spots = { you: [0, 1, 2], bot: [3, 4, 5], pot: [], youBet: [], botBet: [] };
  const next = moveChips(spots, { you: 2, bot: 2, pot: 2, youBet: 0, botBet: 0 });
  assert.deepEqual(next, { you: [0, 1], bot: [3, 4], pot: [2, 5], youBet: [], botBet: [] });
});

test('no chip is ever lost or copied', () => {
  const random = seededRandom(1);
  let spots = { you: [...Array(20).keys()], bot: [], pot: [], youBet: [], botBet: [] };
  for (let i = 0; i < 2000; i++) {
    const target = { you: 0, bot: 0, pot: 0, youBet: 0, botBet: 0 };
    for (let c = 0; c < 20; c++) target[Object.keys(target)[Math.floor(random() * 5)]]++;
    spots = moveChips(spots, target);
    for (const spot in target) assert.equal(spots[spot].length, target[spot]);
    assert.equal(new Set(Object.values(spots).flat()).size, 20);
  }
});

test('shuffles are even', () => {
  const random = seededRandom(5);
  const seen = {};
  for (let i = 0; i < 60000; i++) {
    const order = shuffle(['J', 'Q', 'K'], random).join('');
    seen[order] = (seen[order] ?? 0) + 1;
  }
  assert.equal(Object.keys(seen).length, 6);
  Object.values(seen).forEach((n) => assert.ok(Math.abs(n - 10000) < 400));
});
