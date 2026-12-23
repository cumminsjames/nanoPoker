// Kuhn poker. You start hand 1, then the start alternates.
// History letters: x check, b bet, c call, f fold.

export const NAMES = { J: 'Jack', Q: 'Queen', K: 'King' };
export const CARDS = Object.keys(NAMES);
export const DECKS = { discrete: CARDS, continuous: Array.from({ length: 100 }, (_, i) => i + 1) };
const rank = (card) => (CARDS.includes(card) ? CARDS.indexOf(card) : card);

const OPEN = ['check', 'bet'];
const FACING_BET = ['fold', 'call'];
export const MOVES = { '': OPEN, x: OPEN, b: FACING_BET, xb: FACING_BET };
const ENDINGS = ['xx', 'bf', 'bc', 'xbf', 'xbc'];
const LETTERS = { check: 'x', bet: 'b', call: 'c', fold: 'f' };

const other = (who) => (who === 'you' ? 'bot' : 'you');
export const starter = (match) => (match.hand % 2 ? 'you' : 'bot');
const player = (match, turn) => (turn % 2 ? other(starter(match)) : starter(match));

// With the last chip anted, there is nothing left to bet.
const allIn = ({ start }) => start.you === 1 || start.bot === 1;
export const isDone = (match) => allIn(match) || ENDINGS.includes(match.history);
export const turn = (match) => (isDone(match) ? null : player(match, match.history.length));
export const actions = (match) => (isDone(match) ? [] : MOVES[match.history]);

export const newMatch = (cards) => ({ hand: 1, start: { you: 10, bot: 10 }, cards, history: '', paid: false });
export const payOut = (match) => ({ ...match, paid: true });

export function nextHand(match, cards) {
  const { you, bot } = chips(match);
  return { ...newMatch(cards), hand: match.hand + 1, start: { you, bot } };
}

export function act(match, action) {
  if (!actions(match).includes(action)) throw new Error(`Illegal action: ${action}`);
  return { ...match, history: match.history + LETTERS[action] };
}

// folded is null at showdown.
export function result(match) {
  const { cards, history } = match;
  const folded = history.endsWith('f') ? player(match, history.length - 1) : null;
  const best = rank(cards.you) > rank(cards.bot) ? 'you' : 'bot';
  return { winner: folded ? other(folded) : best, folded };
}

// Where all 20 chips are.
export function chips(match) {
  const { start, history, paid } = match;
  const bets = { you: 0, bot: 0 };
  [...history].forEach((letter, i) => { if ('bc'.includes(letter)) bets[player(match, i)]++; });
  const spots = { you: start.you - 1 - bets.you, bot: start.bot - 1 - bets.bot, pot: 2, youBet: bets.you, botBet: bets.bot };
  if (!paid) return spots;
  spots[result(match).winner] += 2 + bets.you + bets.bot;
  return { ...spots, pot: 0, youBet: 0, botBet: 0 };
}

export function isOver(match) {
  const { you, bot } = chips(match);
  return match.paid && (!you || !bot);
}

// Rejects stale or edited saves.
export function isValid(match) {
  try {
    const { hand, start: { you, bot }, cards, history, paid } = match;
    const dealt = [cards.you, cards.bot, cards.deck];
    return Number.isInteger(hand) && hand > 0
      && Number.isInteger(you) && you > 0 && bot > 0 && you + bot === 20
      && new Set(dealt).size === 3
      && Object.values(DECKS).some((deck) => dealt.every((card) => deck.includes(card)))
      && typeof paid === 'boolean'
      && (allIn(match) ? history === '' : ENDINGS.includes(history) || (!paid && Object.keys(MOVES).includes(history)));
  } catch {
    return false;
  }
}

export const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;

export function deal(mode, random = secureRandom) {
  const deck = [...DECKS[mode]];
  const draw = () => deck.splice(Math.floor(random() * deck.length), 1)[0];
  return { you: draw(), bot: draw(), deck: draw() };
}

// Moves as few chips as possible, from the tops of the stacks.
export function moveChips(spots, target) {
  const next = {};
  const moving = [];
  for (const spot in spots) {
    next[spot] = spots[spot].slice(0, target[spot]);
    moving.push(...spots[spot].slice(target[spot]));
  }
  for (const spot in next) next[spot].push(...moving.splice(0, target[spot] - next[spot].length));
  return next;
}
