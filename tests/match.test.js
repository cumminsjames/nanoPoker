import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARDS } from '../public/js/game/kuhn.js';
import {
  TOTAL_CHIPS, act, actions, chips, dealt, isDone, isOver, isValidMatch, newMatch, nextHand, payOut, result, starter, turn,
} from '../public/js/game/match.js';
import { seededRandom, shuffle } from '../public/js/game/rng.js';
import { LEVELS } from '../public/js/bots/strategies.js';
import { chooseAction } from '../public/js/bots/bot.js';

const total = (match) => Object.values(chips(match)).reduce((a, b) => a + b, 0);
const cards = (you, bot, deck) => ({ you, bot, deck });

test('a new match starts with 10 chips each, one anted, and you first', () => {
  const match = newMatch(cards('Q', 'J', 'K'));
  assert.deepEqual(chips(match), { you: 9, bot: 9, pot: 2, youBet: 0, botBet: 0 });
  assert.equal(turn(match), 'you');
});

test('a called bet moves two chips to the winner', () => {
  let match = act(act(newMatch(cards('Q', 'J', 'K')), 'bet'), 'call');
  assert.deepEqual(chips(match), { you: 8, bot: 8, pot: 2, youBet: 1, botBet: 1 });
  assert.deepEqual(result(match), { winner: 'you', folded: null });
  match = payOut(match);
  assert.deepEqual(chips(match), { you: 12, bot: 8, pot: 0, youBet: 0, botBet: 0 });
});

test('folding gives up the pot whatever the cards', () => {
  const match = act(act(act(newMatch(cards('K', 'J', 'Q')), 'check'), 'bet'), 'fold');
  assert.deepEqual(result(match), { winner: 'bot', folded: 'you' });
  assert.equal(chips(payOut(match)).bot, 11);
});

test('the bot starts hand 2, and results still go to the right player', () => {
  const first = payOut(act(act(newMatch(cards('Q', 'J', 'K')), 'check'), 'check'));
  const second = nextHand(first, cards('J', 'K', 'Q'));
  assert.equal(starter(second), 'bot');
  assert.equal(turn(second), 'bot');
  assert.deepEqual(result(act(act(second, 'bet'), 'call')), { winner: 'bot', folded: null });
});

test('anteing the last chip goes straight to showdown, for either side', () => {
  for (const [you, bot] of [[1, 19], [19, 1]]) {
    const match = { hand: 5, start: { you, bot }, cards: cards('K', 'J', 'Q'), history: '', paid: false };
    assert.ok(isDone(match));
    assert.equal(turn(match), null);
    assert.deepEqual(actions(match), []);
    assert.throws(() => act(match, 'check'));
    assert.equal(chips(payOut(match)).you, you + 1);
    assert.equal(isOver(payOut(match)), you === 19);
  }
});

test('whole matches keep 20 chips, alternate the start, and end with one side broke', () => {
  const random = seededRandom(7);
  const deal = () => dealt(shuffle(CARDS, random));
  for (let game = 0; game < 300; game++) {
    const level = LEVELS[game % LEVELS.length];
    let match = newMatch(deal());
    let previous = null;
    for (;;) {
      assert.notEqual(starter(match), previous);
      previous = starter(match);
      while (!isDone(match)) {
        assert.ok(isValidMatch(match));
        const who = turn(match);
        const action = who === 'bot'
          ? chooseAction({ level, card: match.cards.bot, history: match.history }, random)
          : actions(match)[random() < 0.5 ? 0 : 1];
        match = act(match, action);
        assert.equal(total(match), TOTAL_CHIPS);
        assert.ok(Object.values(chips(match)).every((n) => n >= 0));
      }
      match = payOut(match);
      assert.ok(isValidMatch(match));
      assert.equal(total(match), TOTAL_CHIPS);
      if (isOver(match)) break;
      match = nextHand(match, deal());
    }
    assert.throws(() => nextHand(match, deal()));
  }
});

test('broken saves are rejected', () => {
  const good = newMatch(cards('Q', 'J', 'K'));
  assert.ok(isValidMatch(JSON.parse(JSON.stringify(good))));
  const bad = [
    null, {}, 'x', { ...good, hand: 0 }, { ...good, start: { you: 15, bot: 10 } }, { ...good, start: { you: 20, bot: 0 } },
    { ...good, cards: cards('Q', 'Q', 'K') }, { ...good, history: 'bb' }, { ...good, history: 'toString' }, { ...good, paid: true },
    { ...good, start: { you: 1, bot: 19 }, history: 'x' },
  ];
  bad.forEach((match) => assert.equal(isValidMatch(match), false));
});
