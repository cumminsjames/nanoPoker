import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BOTS, choose } from '../public/js/bot.js';
import {
  DECKS, act, actions, chips, deal, isDone, isOver, isValid, moveChips, newMatch, nextHand, payOut, result, starter, turn,
} from '../public/js/game.js';
import { seeded } from './random.js';

const cards = (you, bot, deck) => ({ you, bot, deck });
const start = newMatch(cards('Q', 'J', 'K'));
const play = (match, ...moves) => moves.reduce(act, match);

test('every hand pays correctly, for every deal and either starter', () => {
  const endings = [['check', 'check'], ['bet', 'call'], ['check', 'bet', 'call'], ['bet', 'fold'], ['check', 'bet', 'fold']];
  for (const [you, bot] of ['JQ', 'JK', 'QJ', 'QK', 'KJ', 'KQ']) for (const hand of [1, 2]) {
    const high = 'JQK'.indexOf(you) > 'JQK'.indexOf(bot) ? 1 : -1;
    const first = hand === 1 ? 1 : -1;
    const won = endings.map((moves) => chips(payOut(play({ ...newMatch({ you, bot }), hand }, ...moves))).you - 10);
    assert.deepEqual(won, [high, 2 * high, 2 * high, first, -first]);
  }
});

test('the betting tree has five endings, and only a bet can be folded to', () => {
  const walk = (match) => (isDone(match) ? [match.history] : actions(match).flatMap((action) => walk(act(match, action))));
  assert.deepEqual(walk(start), ['xx', 'xbf', 'xbc', 'bf', 'bc']);
  assert.deepEqual(actions(start), ['check', 'bet']);
  assert.throws(() => act(start, 'fold'));
  assert.throws(() => play(start, 'bet', 'bet'));
  assert.throws(() => play(start, 'check', 'check', 'check'));
});

test('a new match has 10 chips each, one anted, and you first', () => {
  assert.deepEqual(chips(start), { you: 9, bot: 9, pot: 2, youBet: 0, botBet: 0 });
  assert.equal(turn(start), 'you');
});

test('a called bet moves two chips to the winner', () => {
  const match = play(start, 'bet', 'call');
  assert.deepEqual(chips(match), { you: 8, bot: 8, pot: 2, youBet: 1, botBet: 1 });
  assert.deepEqual(result(match), { winner: 'you', folded: null });
  assert.deepEqual(chips(payOut(match)), { you: 12, bot: 8, pot: 0, youBet: 0, botBet: 0 });
});

test('folding gives up the pot, whatever the cards', () => {
  assert.deepEqual(result(play(newMatch(cards('K', 'J', 'Q')), 'check', 'bet', 'fold')), { winner: 'bot', folded: 'you' });
});

test('the higher number wins', () => {
  for (const [you, bot, winner] of [[100, 99, 'you'], [9, 10, 'bot'], [2, 1, 'you'], [20, 100, 'bot']]) {
    assert.equal(result(play(newMatch(cards(you, bot, 50)), 'check', 'check')).winner, winner);
  }
});

test('anteing the last chip goes straight to showdown', () => {
  for (const [you, bot] of [[1, 19], [19, 1]]) {
    const match = { ...newMatch(cards('K', 'J', 'Q')), start: { you, bot } };
    assert.equal(turn(match), null);
    assert.deepEqual(actions(match), []);
    assert.equal(chips(payOut(match)).you, you + 1);
    assert.equal(isOver(payOut(match)), you === 19);
  }
});

test('whole matches keep 20 chips, alternate the start, and end with one side broke', () => {
  const random = seeded(7);
  for (let i = 0; i < 300; i++) {
    const level = Object.keys(BOTS)[i % 3];
    const mode = Object.keys(DECKS)[i % 2];
    const check = (match) => {
      const counts = Object.values(chips(match));
      assert.ok(isValid(match) && counts.every((n) => n >= 0));
      assert.equal(counts.reduce((a, b) => a + b), 20);
    };
    let match = newMatch(deal(mode, random));
    for (;;) {
      check(match);
      while (!isDone(match)) {
        match = act(match, turn(match) === 'bot' ? choose(level, match.cards.bot, match.history, random) : actions(match)[+(random() < 0.5)]);
        check(match);
      }
      match = payOut(match);
      check(match);
      if (isOver(match)) break;
      const next = nextHand(match, deal(mode, random));
      assert.notEqual(starter(next), starter(match));
      match = next;
    }
  }
});

test('broken saves are rejected', () => {
  assert.ok(isValid(JSON.parse(JSON.stringify(start))));
  const edits = [
    { hand: 0 }, { start: { you: 15, bot: 10 } }, { start: { you: 20, bot: 0 } }, { cards: cards('Q', 'Q', 'K') },
    { cards: cards(7, 7, 8) }, { cards: cards(0, 1, 2) }, { cards: cards(1, 2, 101) }, { cards: cards('J', 2, 3) },
    { history: 'bb' }, { history: 'toString' }, { history: ['x'] }, { paid: true }, { start: { you: 1, bot: 19 }, history: 'x' },
  ];
  for (const bad of [undefined, null, {}, 'x', ...edits.map((edit) => ({ ...start, ...edit }))]) assert.equal(isValid(bad), false);
});

test('chips move from the top of a stack, and the rest stay put', () => {
  const spots = { you: [0, 1, 2], bot: [3, 4, 5], pot: [], youBet: [], botBet: [] };
  const next = moveChips(spots, { you: 2, bot: 2, pot: 2, youBet: 0, botBet: 0 });
  assert.deepEqual(next, { you: [0, 1], bot: [3, 4], pot: [2, 5], youBet: [], botBet: [] });
});

test('no chip is ever lost or copied', () => {
  const random = seeded(1);
  let spots = { you: [...Array(20).keys()], bot: [], pot: [], youBet: [], botBet: [] };
  for (let i = 0; i < 2000; i++) {
    const target = { you: 0, bot: 0, pot: 0, youBet: 0, botBet: 0 };
    for (let chip = 0; chip < 20; chip++) target[Object.keys(target)[Math.floor(random() * 5)]]++;
    spots = moveChips(spots, target);
    for (const spot in target) assert.equal(spots[spot].length, target[spot]);
    assert.equal(new Set(Object.values(spots).flat()).size, 20);
  }
});

test('deals are even', () => {
  const random = seeded(5);
  const seen = {};
  for (let i = 0; i < 60000; i++) {
    const order = Object.values(deal('discrete', random)).join('');
    seen[order] = (seen[order] ?? 0) + 1;
  }
  assert.equal(Object.keys(seen).length, 6);
  for (const n of Object.values(seen)) assert.ok(Math.abs(n - 10000) < 400);

  const counts = { you: {}, bot: {}, deck: {} };
  for (let i = 0; i < 100000; i++) {
    const cards = deal('continuous', random);
    assert.equal(new Set(Object.values(cards)).size, 3);
    for (const who in cards) counts[who][cards[who]] = (counts[who][cards[who]] ?? 0) + 1;
  }
  for (const who in counts) for (const card of DECKS.continuous) assert.ok(Math.abs(counts[who][card] - 1000) < 160);
});
