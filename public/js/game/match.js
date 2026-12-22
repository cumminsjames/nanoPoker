// A match: hand after hand until one side has every chip.
//
// The state is a small plain object, and everything else is worked out from it:
//   hand     hand number, from 1
//   start    chips each side had before the ante
//   cards    { you, bot, deck }
//   history  the betting so far (see kuhn.js)
//   paid     whether the pot has gone to the winner

import {
  CARDS, applyAction, betsBySeat, handResult, higherCard, isDecision, isEnding, legalActions, seatToAct,
} from './kuhn.js';

export const STARTING_CHIPS = 10;
export const TOTAL_CHIPS = 2 * STARTING_CHIPS;

const other = (who) => (who === 'you' ? 'bot' : 'you');

export const dealt = ([you, bot, deck]) => ({ you, bot, deck });

export const newMatch = (cards) => ({
  hand: 1,
  start: { you: STARTING_CHIPS, bot: STARTING_CHIPS },
  cards,
  history: '',
  paid: false,
});

// You start hand 1, then the start alternates.
export const starter = (match) => (match.hand % 2 === 1 ? 'you' : 'bot');
const playerInSeat = (match, seat) => (seat === 0 ? starter(match) : other(starter(match)));

// Someone anted their last chip, so there is nothing left to bet with.
export const isAllIn = (match) => match.start.you === 1 || match.start.bot === 1;

export const isDone = (match) => isAllIn(match) || isEnding(match.history);
export const turn = (match) => (isDone(match) ? null : playerInSeat(match, seatToAct(match.history)));
export const actions = (match) => (isDone(match) ? [] : legalActions(match.history));

export function act(match, action) {
  if (isDone(match)) throw new Error('The hand is over');
  return { ...match, history: applyAction(match.history, action) };
}

// { winner, folded }, each 'you' or 'bot'. folded is null at a showdown.
export function result(match) {
  if (!isDone(match)) return null;
  const { cards, history } = match;
  if (isAllIn(match)) {
    return { winner: higherCard(cards.you, cards.bot) === 0 ? 'you' : 'bot', folded: null };
  }
  const seats = [cards[playerInSeat(match, 0)], cards[playerInSeat(match, 1)]];
  const { winner, folded } = handResult(seats, history);
  return {
    winner: playerInSeat(match, winner),
    folded: folded === null ? null : playerInSeat(match, folded),
  };
}

// Where all 20 chips are right now.
export function chips(match) {
  const bets = betsBySeat(match.history);
  const bet = { [playerInSeat(match, 0)]: bets[0], [playerInSeat(match, 1)]: bets[1] };
  const spots = {
    you: match.start.you - 1 - bet.you,
    bot: match.start.bot - 1 - bet.bot,
    pot: 2,
    youBet: bet.you,
    botBet: bet.bot,
  };
  if (!match.paid) return spots;
  const { winner } = result(match);
  spots[winner] += spots.pot + spots.youBet + spots.botBet;
  return { ...spots, pot: 0, youBet: 0, botBet: 0 };
}

export function payOut(match) {
  if (!isDone(match) || match.paid) throw new Error('There is no pot to pay out');
  return { ...match, paid: true };
}

export function isOver(match) {
  if (!match.paid) return false;
  const { you, bot } = chips(match);
  return you === 0 || bot === 0;
}

export function nextHand(match, cards) {
  if (!match.paid || isOver(match)) throw new Error('There is no next hand');
  const { you, bot } = chips(match);
  return { hand: match.hand + 1, start: { you, bot }, cards, history: '', paid: false };
}

// Guards against stale or edited saves.
export function isValidMatch(match) {
  try {
    const { hand, start, cards, history, paid } = match;
    const whole = (n) => Number.isInteger(n) && n >= 1;
    if (!whole(hand) || !whole(start.you) || !whole(start.bot)) return false;
    if (start.you + start.bot !== TOTAL_CHIPS || typeof paid !== 'boolean') return false;
    if ([cards.you, cards.bot, cards.deck].sort().join() !== [...CARDS].sort().join()) return false;
    if (typeof history !== 'string') return false;
    if (isAllIn(match)) return history === '';
    return isEnding(history) || (isDecision(history) && !paid);
  } catch {
    return false;
  }
}
