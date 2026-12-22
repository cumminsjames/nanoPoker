import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOTS, choose } from '../public/js/bot.js';
import { CARDS, MOVES, act, actions, chips, isDone, newMatch, payOut, turn } from '../public/js/game.js';
import { seeded } from './random.js';

const DEALS = CARDS.flatMap((you) => CARDS.filter((card) => card !== you).map((bot) => ({ you, bot })));

// Your exact average result per hand. You start hand 1, the bot hand 2.
function average(yours, bots, hand) {
  const value = (match) => {
    if (isDone(match)) return chips(payOut(match)).you - 10;
    const who = turn(match);
    const chance = (who === 'you' ? yours : bots)[match.history][match.cards[who]];
    const [passive, aggressive] = actions(match).map((action) => value(act(match, action)));
    return chance * aggressive + (1 - chance) * passive;
  };
  return DEALS.reduce((sum, cards) => sum + value({ ...newMatch(cards), hand }), 0) / DEALS.length;
}

// All 64 ways to play a hand without randomizing.
function pureStrategies(hand) {
  const spots = (hand === 1 ? ['', 'xb'] : ['x', 'b']).flatMap((history) => CARDS.map((card) => [history, card]));
  return Array.from({ length: 64 }, (_, bits) => {
    const strategy = { '': {}, x: {}, b: {}, xb: {} };
    spots.forEach(([history, card], i) => { strategy[history][card] = (bits >> i) & 1; });
    return strategy;
  });
}

const best = (bot, hand) => Math.max(...pureStrategies(hand).map((yours) => average(yours, bot, hand)));
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

for (const [level, loss] of [['hard', 0], ['medium', 1 / 4], ['easy', 11 / 24]]) {
  test(`${level} loses ${loss.toFixed(3)} chips per hand to perfect play`, () => {
    close((best(BOTS[level], 1) + best(BOTS[level], 2)) / 2, loss);
  });
}

test('going first against hard costs 1/18 of a chip', () => close(average(BOTS.hard, BOTS.hard, 1), -1 / 18));

test('bots follow their tables', () => {
  const random = seeded(3);
  const n = 30000;
  for (const level in BOTS) for (const history in MOVES) for (const card of CARDS) {
    let aggressive = 0;
    for (let i = 0; i < n; i++) aggressive += MOVES[history].indexOf(choose(level, card, history, random));
    assert.ok(Math.abs(aggressive / n - BOTS[level][history][card]) < 0.015, `${level} ${history} ${card}`);
  }
});
