import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAction, betsBySeat, handResult, isEnding, legalActions, seatToAct } from '../public/js/game/kuhn.js';

const DEALS = ['JQ', 'JK', 'QJ', 'QK', 'KJ', 'KQ'].map((d) => [...d]);

// What seat 0 wins or loses, including the ante.
function payoff(cards, history) {
  const { winner } = handResult(cards, history);
  const loserPaid = 1 + betsBySeat(history)[1 - winner];
  return winner === 0 ? loserPaid : -loserPaid;
}

test('every betting sequence pays correctly for every deal', () => {
  for (const cards of DEALS) {
    const high = 'JQK'.indexOf(cards[0]) > 'JQK'.indexOf(cards[1]) ? 1 : -1;
    assert.equal(payoff(cards, 'xx'), high);
    assert.equal(payoff(cards, 'bc'), 2 * high);
    assert.equal(payoff(cards, 'xbc'), 2 * high);
    assert.equal(payoff(cards, 'bf'), 1);
    assert.equal(payoff(cards, 'xbf'), -1);
  }
});

test('the betting tree has exactly five endings', () => {
  const endings = [];
  const walk = (history) => {
    if (isEnding(history)) return endings.push(history);
    return legalActions(history).forEach((action) => walk(applyAction(history, action)));
  };
  walk('');
  assert.deepEqual(endings.sort(), ['bc', 'bf', 'xbc', 'xbf', 'xx']);
});

test('you can only fold when facing a bet', () => {
  assert.deepEqual(legalActions(''), ['check', 'bet']);
  assert.deepEqual(legalActions('x'), ['check', 'bet']);
  assert.deepEqual(legalActions('b'), ['fold', 'call']);
  assert.deepEqual(legalActions('xb'), ['fold', 'call']);
  assert.throws(() => applyAction('', 'fold'));
  assert.throws(() => applyAction('b', 'bet'));
  assert.throws(() => applyAction('xx', 'check'));
});

test('the right seat acts', () => {
  assert.deepEqual(['', 'x', 'b', 'xb', 'xx'].map(seatToAct), [0, 1, 1, 0, null]);
});
