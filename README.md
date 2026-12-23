# Nano Poker

<p align="center">
  <img src="assets/logo.svg" alt="Nano Poker logo" width="25%">
</p>

<p align="center">
  <img
    src="https://img.shields.io/badge/JavaScript-no%20dependencies-blue?style=flat-square&logo=javascript"
    alt="JavaScript, no dependencies"
  />
  <a href="https://github.com/cumminsjames/nanoPoker/blob/main/LICENSE">
    <img
      src="https://img.shields.io/github/license/cumminsjames/nanoPoker?style=flat-square"
      alt="Apache-2.0 License"
    />
  </a>
</p>

**Nano Poker** is the smallest interesting game of poker, played against a bot at [nanopoker.app](https://nanopoker.app). Three cards or a hundred, ten chips each, and about 600 lines of JavaScript.

<p align="center">
  <img src="public/img/jack.svg" alt="Jack" width="15%">
  <img src="public/img/queen.svg" alt="Queen" width="15%">
  <img src="public/img/king.svg" alt="King" width="15%">
</p>

## Contents

- [The game](#the-game)
- [The bots](#the-bots)
- [How it works](#how-it-works)
- [Run, test, deploy](#run-test-deploy)
- [Layout](#layout)
- [License](#license)

## The game

[Kuhn poker](https://en.wikipedia.org/wiki/Kuhn_poker) strips poker down to its irreducible core: hidden cards, betting, and bluffing. The deck is a Jack, a Queen, and a King. Each player antes one chip and gets one card, and the third stays hidden. The first player checks or bets one chip. Facing a bet, you fold or call. The higher card takes the pot.

That leaves just five ways a hand can go:

| First | Second | First | Pot goes to |
|---|---|---|---|
| Check | Check | | Higher card |
| Check | Bet | Fold | Second player |
| Check | Bet | Call | Higher card |
| Bet | Fold | | First player |
| Bet | Call | | Higher card |

Players take turns going first, and the match ends when one has all 20 chips. If anyone antes their last chip, the hand goes straight to showdown.

That is **Faces** mode. **Numbers** mode keeps the betting but deals from 100 cards, numbered 1 to 100. It stands in for continuous Kuhn poker, where each player gets a random number between 0 and 1.

## The bots

Each bot is a small table: the chance of betting or calling, given its card and the betting so far. It never sees your card.

| Bot | Strategy | Loses to perfect play |
|---|---|---|
| Easy | Flips a coin | 11/24 of a chip per hand |
| Medium | Honest: only bets or calls with a King | 1/4 of a chip per hand |
| Hard | Game-theory optimal | Nothing |

Hard plays a Nash equilibrium, so no strategy can beat it in the long run. It bluffs with a third of its Jacks, always bets its Kings, and calls with some of its Queens:

| | Jack | Queen | King |
|---|---|---|---|
| Bet | 1/3 | 0 | 1 |
| Call, going second | 0 | 1/3 | 1 |
| Call, after checking | 0 | 2/3 | 1 |

Going first is a disadvantage worth exactly 1/18 of a chip per hand.

In Numbers mode, Easy still flips a coin, and Medium bets or calls with 60 and up. Hard is again a Nash equilibrium. It bets its best cards, bluffs with its worst, and checks the rest:

| | Bluffs with | Bets or calls with | Sometimes |
|---|---|---|---|
| Bet, going first | 1 to 10 | 69 to 100 | 11 (11/12), 68 (3/4) |
| Bet, after a check | 1 to 16 | 52 to 100 | 17 (1/2), 51 (1/2) |
| Call, going second | | 35 to 100 | |
| Call, after checking | | 35 to 100 | 34 (1/4) |

Perfect play wins nothing from Hard, 0.27 chips per hand from Medium, and 0.41 from Easy. Going first costs 1121/19800 of a chip. The tests check all of these numbers by working out the best possible play against each bot.

## How it works

A match is a plain object, and everything else is worked out from it:

```js
{ hand: 1, start: { you: 10, bot: 10 }, cards: { you: 'Q', bot: 'J', deck: 'K' }, history: 'xb', paid: false }
```

- `history` has one letter per action: `x` check, `b` bet, `c` call, `f` fold.
- `game.js` holds the rules as pure functions, so they run the same in the browser and in the tests.
- `main.js` plays the match and describes each scene. `table.js` draws it, and CSS animates the change.
- `sound.js` synthesizes every sound, so there are no audio files.

There is no framework, no build step, and no server. The page loads nothing from other sites.

## Run, test, deploy

```sh
npm start   # http://127.0.0.1:8000, needs Python 3
npm test    # needs Node.js 22 or later
```

Every push to `main` deploys to Cloudflare, if the tests pass. To set that up, create an application from this repository under Workers & Pages, named `nanopoker`, with the build command `npm test` and the deploy command `npx wrangler deploy`.

## Layout

```text
public/         the site, served as is
  js/           game, bots, table, logo, sound
  css/          styles
  img/          cards and chips
  fonts/        DM Sans and DM Serif Display
  _headers      security headers
tests/          rules, bots, and whole matches
assets/         README logo
wrangler.jsonc  Cloudflare settings
```

## License

Apache-2.0 — see [LICENSE](LICENSE). The fonts are under the [SIL Open Font License](public/fonts).
