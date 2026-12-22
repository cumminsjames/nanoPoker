// How often each bot bets or calls, by betting history and card.
// Otherwise it checks or folds.
//
//   ''  acting first          x   acting second, after a check
//   b   facing a bet          xb  checked, then facing a bet

const always = (row) => ({ '': row, x: row, b: row, xb: row });

export const STRATEGIES = {
  // Ignores its card.
  easy: always({ J: 1 / 2, Q: 1 / 2, K: 1 / 2 }),

  // Honest: only puts chips in with the King.
  medium: always({ J: 0, Q: 0, K: 1 }),

  // Game-theory optimal. The first player has a family of optimal strategies;
  // this is the one that bets and bluffs the most.
  hard: {
    '': { J: 1 / 3, Q: 0, K: 1 },
    x: { J: 1 / 3, Q: 0, K: 1 },
    b: { J: 0, Q: 1 / 3, K: 1 },
    xb: { J: 0, Q: 2 / 3, K: 1 },
  },
};

export const LEVELS = Object.keys(STRATEGIES);
