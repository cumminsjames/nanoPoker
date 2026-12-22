import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, applyAction, betsBySeat, handResult, isEnding, legalActions, seatToAct } from '../public/js/game/kuhn.js';
import { STRATEGIES } from '../public/js/bots/strategies.js';
import { chooseAction } from '../public/js/bots/bot.js';
import { seededRandom } from '../public/js/game/rng.js';

const HISTORIES = ['', 'x', 'b', 'xb'];

// Exact average result for the player, who sits in `seat`, over all six deals.
function average(player, bot, seat) {
  const value = (cards, history) => {
    if (isEnding(history)) {
      const { winner } = handResult(cards, history);
      const loserPaid = 1 + betsBySeat(history)[1 - winner];
      return winner === seat ? loserPaid : -loserPaid;
    }
    const acting = seatToAct(history);
    const chance = (acting === seat ? player : bot)[history][cards[acting]];
    const [passive, aggressive] = legalActions(history).map((action) => applyAction(history, action));
    return (chance && chance * value(cards, aggressive)) + (chance < 1 && (1 - chance) * value(cards, passive));
  };
  const deals = CARDS.flatMap((a) => CARDS.filter((b) => b !== a).map((b) => [a, b]));
  return deals.reduce((sum, cards) => sum + value(cards, ''), 0) / deals.length;
}

// All 64 ways to play a seat without randomising.
function pureStrategies(seat) {
  const spots = HISTORIES.filter((h) => seatToAct(h) === seat).flatMap((h) => CARDS.map((card) => [h, card]));
  return Array.from({ length: 2 ** spots.length }, (_, bits) => {
    const strategy = { '': {}, x: {}, b: {}, xb: {} };
    spots.forEach(([h, card], i) => { strategy[h][card] = (bits >> i) & 1; });
    return strategy;
  });
}

// The most any player can win per hand, averaged over going first and second.
const bestResponse = (bot) => [0, 1]
  .map((seat) => Math.max(...pureStrategies(seat).map((player) => average(player, bot, seat))))
  .reduce((a, b) => a + b) / 2;

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test('hard cannot be beaten by any strategy', () => close(bestResponse(STRATEGIES.hard), 0));
test('medium loses a quarter of a chip per hand to perfect play', () => close(bestResponse(STRATEGIES.medium), 1 / 4));
test('easy loses 11/24 of a chip per hand to perfect play', () => close(bestResponse(STRATEGIES.easy), 11 / 24));

test('going first against hard costs exactly 1/18 of a chip', () => {
  close(average(STRATEGIES.hard, STRATEGIES.hard, 0), -1 / 18);
});

test('bots follow their tables', () => {
  const random = seededRandom(3);
  const n = 30000;
  for (const [level, table] of Object.entries(STRATEGIES)) {
    for (const history of HISTORIES) {
      for (const card of CARDS) {
        let aggressive = 0;
        for (let i = 0; i < n; i++) {
          const action = chooseAction({ level, card, history }, random);
          assert.ok(legalActions(history).includes(action));
          if (action === 'bet' || action === 'call') aggressive++;
        }
        assert.ok(Math.abs(aggressive / n - table[history][card]) < 0.015, `${level} ${history} ${card}`);
      }
    }
  }
});
