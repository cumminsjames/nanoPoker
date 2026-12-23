import { CARDS, MOVES, secureRandom } from './game.js';

const always = (row) => ({ '': row, x: row, b: row, xb: row });

// Chance of betting or calling, by history and card.
export const BOTS = {
  easy: always({ J: 1 / 2, Q: 1 / 2, K: 1 / 2 }),
  medium: always({ J: 0, Q: 0, K: 1 }),
  // Game-theory optimal, with the most bluffing.
  hard: {
    '': { J: 1 / 3, Q: 0, K: 1 },
    x: { J: 1 / 3, Q: 0, K: 1 },
    b: { J: 0, Q: 1 / 3, K: 1 },
    xb: { J: 0, Q: 2 / 3, K: 1 },
  },
};

// For cards 1 to 100: bet or call up to the first number (a bluff), and from the second.
// A fraction is the chance for the card on the edge: 16.5 bluffs with half of its 17s.
const RANGES = {
  medium: always([0, 60]),
  hard: { '': [10 + 11 / 12, 68.25], x: [16.5, 51.5], b: [0, 35], xb: [0, 34.75] },
};

export function chance(level, card, history) {
  if (level === 'easy') return 1 / 2;
  if (CARDS.includes(card)) return BOTS[level][history][card];
  const [low, high] = RANGES[level][history];
  return Math.min(1, Math.max(0, low - card + 1, card - high + 1));
}

// Sees only its own card and the betting.
export function choose(level, card, history, random = secureRandom) {
  const [passive, aggressive] = MOVES[history];
  return random() < chance(level, card, history) ? aggressive : passive;
}
