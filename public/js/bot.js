import { MOVES, secureRandom } from './game.js';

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

// Sees only its own card and the betting.
export function choose(level, card, history, random = secureRandom) {
  const [passive, aggressive] = MOVES[history];
  return random() < BOTS[level][history][card] ? aggressive : passive;
}
