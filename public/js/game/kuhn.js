// The rules of one hand of Kuhn poker. Seat 0 acts first, seat 1 second.
//
// A hand's history is a string with one letter per action:
//   x = check, b = bet, c = call, f = fold

export const CARDS = ['J', 'Q', 'K'];

const LETTER = { check: 'x', bet: 'b', call: 'c', fold: 'f' };
const OPEN = ['check', 'bet'];
const FACING_BET = ['fold', 'call'];

// Every history where someone still has to act.
const DECISIONS = {
  '': { seat: 0, actions: OPEN },
  x: { seat: 1, actions: OPEN },
  b: { seat: 1, actions: FACING_BET },
  xb: { seat: 0, actions: FACING_BET },
};

const ENDINGS = ['xx', 'bf', 'bc', 'xbf', 'xbc'];

export const isDecision = (history) => Object.hasOwn(DECISIONS, history);
export const isEnding = (history) => ENDINGS.includes(history);

export const seatToAct = (history) => (isDecision(history) ? DECISIONS[history].seat : null);
export const legalActions = (history) => (isDecision(history) ? DECISIONS[history].actions : []);

export function applyAction(history, action) {
  if (!legalActions(history).includes(action)) {
    throw new Error(`Illegal action "${action}" after "${history}"`);
  }
  return history + LETTER[action];
}

// Chips each seat has put in beyond the ante.
export function betsBySeat(history) {
  const bets = [0, 0];
  [...history].forEach((letter, i) => {
    if (letter === 'b' || letter === 'c') bets[i % 2] += 1;
  });
  return bets;
}

export const higherCard = (a, b) => (CARDS.indexOf(a) > CARDS.indexOf(b) ? 0 : 1);

// Who wins a finished hand, given each seat's card.
export function handResult(cards, history) {
  if (!isEnding(history)) throw new Error(`Hand is not finished: "${history}"`);
  if (history.endsWith('f')) {
    const folded = (history.length - 1) % 2;
    return { winner: 1 - folded, folded };
  }
  return { winner: higherCard(cards[0], cards[1]), folded: null };
}
