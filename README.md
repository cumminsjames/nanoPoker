<p align="center">
  <img src="assets/logo.svg" alt="Nano Poker logo" width="25%">
</p>

<p align="center">
  <a href="https://github.com/cumminsjames/nanoPoker/actions/workflows/ci.yml">
    <img
      src="https://img.shields.io/github/actions/workflow/status/cumminsjames/nanoPoker/ci.yml?branch=main&style=flat-square&label=tests"
      alt="Tests status"
    />
  </a>
  <a href="https://github.com/cumminsjames/nanoPoker/releases/latest">
    <img
      src="https://img.shields.io/github/v/release/cumminsjames/nanoPoker?style=flat-square"
      alt="Latest release"
    />
  </a>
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

**Nano Poker** is Kuhn poker, a tiny game of betting and bluffing, played against a bot at [nanopoker.app](https://nanopoker.app).

## Contents

- [Introduction](#introduction)
- [Game rules](#game-rules)
- [The bots](#the-bots)
- [Why Hard is optimal](#why-hard-is-optimal)
- [How to beat the bots](#how-to-beat-the-bots)
- [License](#license)

## Introduction

[Kuhn poker](https://en.wikipedia.org/wiki/Kuhn_poker) strips poker down to its irreducible core: hidden cards, betting, and bluffing. It is small enough to solve by hand, yet perfect play still has to bluff, and to call without being sure.

## Game rules

There are two game modes, Faces and Numbers. They share the same rules and differ only in the deck:

- **Faces:** a Jack, a Queen, and a King.
- **Numbers:** 100 cards, numbered 1 to 100. It stands in for continuous Kuhn poker, where each player gets a random number between 0 and 1.

<p align="center">
  <img src="public/img/jack.svg" alt="Jack" width="15%">
  <img src="public/img/queen.svg" alt="Queen" width="15%">
  <img src="public/img/king.svg" alt="King" width="15%">
</p>

In both modes, each player antes one chip and gets one hidden card. The first player checks or bets one chip. After a check, the second player has the same choice. Whoever faces a bet folds or calls, and that ends the hand. That leaves five ways a hand can go, shown here as a game tree. The chips show how much the winner gains:

<p align="center">
  <img src="assets/tree-rules.svg" alt="Game tree. The first player checks or bets, and the second player replies. After a check and a bet, the first player folds or calls." width="100%">
</p>

The same five endings as a table:

| First | Second | First | Pot goes to | Winner gains |
|---|---|---|---|---|
| Check | Check | | Higher card | 1 |
| Check | Bet | Fold | Second player | 1 |
| Check | Bet | Call | Higher card | 2 |
| Bet | Fold | | First player | 1 |
| Bet | Call | | Higher card | 2 |

Players start with 10 chips each and take turns going first. The match ends when one has all 20. If anyone antes their last chip, the hand goes straight to showdown.

## The bots

A bot sees only its own card and the betting so far. From here on, the **opponent** is whoever plays against the bot.

- **Easy** flips a coin for every decision, in both modes, whether it goes first or second.
- **Medium** never bluffs. It bets or calls with a King in Faces, or with 60 and up in Numbers, and otherwise checks or folds. It also plays the same going first or second.
- **Hard** is game-theory optimal, and plays differently going first and second.

In Faces, Hard plays each card like this. Where it mixes two actions, their probabilities add to 1:

| Hard goes | Situation | Jack | Queen | King |
|---|---|---|---|---|
| First | Opening the hand | Bet 1/3, check 2/3 | Always check | Always bet |
| First | Opponent bets after Hard checks | Always fold | Call 2/3, fold 1/3 | Never happens |
| Second | Opponent checks | Bet 1/3, check 2/3 | Always check | Always bet |
| Second | Opponent bets | Always fold | Call 1/3, fold 2/3 | Always call |

On the game tree, each box shows the cards that take that action, with their probabilities underneath. Hard follows the first player's boxes when it goes first, and the second player's when it goes second:

<p align="center">
  <img src="assets/tree-faces.svg" alt="Game tree for Faces, with Hard’s probability of taking each action with a Jack, Queen, or King, as in the table above." width="100%">
</p>

The last fold or call has no King, because Hard always bets a King when it opens.

In Numbers, Hard bets its best cards, bluffs with its worst, and checks the ones in between. Only the cards on the edge of a range mix two actions:

| Hard goes | Situation | Bets or calls | Checks or folds | Mixes |
|---|---|---|---|---|
| First | Opening the hand | **Bets** 1 to 10 and 69 to 100 | **Checks** 12 to 67 | 11: bet 11/12, check 1/12<br>68: bet 3/4, check 1/4 |
| First | Opponent bets after Hard checks | **Calls** 35 to 68 | **Folds** 11 to 33 | 34: call 1/4, fold 3/4 |
| Second | Opponent checks | **Bets** 1 to 16 and 52 to 100 | **Checks** 18 to 50 | 17: bet 1/2, check 1/2<br>51: bet 1/2, check 1/2 |
| Second | Opponent bets | **Calls** 35 to 100 | **Folds** 1 to 34 | |

The second row covers only 11 to 68, because Hard always bets its other cards when it opens.

On the game tree, each bar runs from card 1 on the left to card 100 on the right, and the filled part is the cards that take that action. The labels leave out the cards that mix:

<p align="center">
  <img src="assets/tree-numbers.svg" alt="Game tree for Numbers, with the range of cards that takes each action, as in the table above." width="100%">
</p>

## Why Hard is optimal

Easy and Medium are not optimal, but Hard is. To prove it, we work out every reply to Hard and check that **Hard's own strategy is always among the best**. Hard against itself is then a Nash equilibrium. Since one player's gain is the other's loss, no strategy can beat Hard on average when players take turns going first.

### Faces

These are the opponent's average chips against Hard, with the best in bold.

When the opponent goes first:

| Opponent's card | Bet | Check, then fold | Check, then call |
|---|---|---|---|
| Jack | **−1** | **−1** | −3/2 |
| Queen | −1/2 | **−1/3** | **−1/3** |
| King | **7/6** | 2/3 | **7/6** |

When the opponent goes second:

| Opponent's card | Fold to a bet | Call a bet | Check after a check | Bet after a check |
|---|---|---|---|---|
| Jack | **−1** | −2 | **−1** | **−1** |
| Queen | **−1** | **−1** | **1** | **1** |
| King | −1 | **2** | 1 | **7/5** |

Hard only ever makes bold plays, and mixes only between ties, so it is optimal. Going first is worth (−1 − 1/3 + 7/6) / 3 = **−1/18** of a chip per hand. ∎

### Numbers

Call the opponent's card *c*. We add up the opponent's chips over the 99 cards Hard could hold.

**When the opponent goes first**, Hard calls with 66 cards, and after a check it bets 16½ bluffs and 49½ strong cards:

| Opponent's card | Bet | Check, then fold | Check, then call |
|---|---|---|---|
| 1 to 17 | **−99** | **−99** | below −99 |
| 18 to 50 | the larger of −99 and 4*c* − 236 | **2*c* − 134** | **2*c* − 134** |
| 51 | −32 | −32 | **−31½** |
| 52 to 100 | **4*c* − 236** | −31 | **4*c* − 236** |

**When the opponent goes second and faces a bet**, folding costs 1 and calling wins or loses 2, so a call needs to win 1 time in 4. Hard bets 10 11/12 bluffs and 32 3/4 strong cards, which is exactly 1 in 4. So 12 to 67 can fold or call, lower cards should fold, and higher cards should call.

**When the opponent goes second and Hard checks**, checking is worth 2*c* − 79⅙ for the cards from 12 to 67. Compare betting:

- **Up to 33**, a bet is a bluff worth −45⅙. That ties with checking at *c* = 17, and is better below it.
- **From 35**, a bet is worth 4*c* − 181⅙. That ties with checking at *c* = 51, and is better above it.
- **The rest** follow their neighbors: 1 to 11 and 68 to 100 bet, and 34 checks.

Again, Hard only makes best plays and mixes only between ties, so it is optimal. Adding up the best plays in the first table gives −560½ over 100 × 99 deals, so going first is worth **−1121/19800**, or about −0.057 of a chip per hand. ∎

## How to beat the bots

These are the plays that earn the opponent the most chips per hand. Where it says "either", both choices are equally good.

### Easy

Easy folds half the time, whatever it holds, so bet at every chance. It also bets at random, so call with any card that wins at least 1 time in 4.

| Mode | Opponent goes first | Opponent goes second | Opponent's chips per hand, first / second |
|---|---|---|---|
| Faces | Always bet | Bet after a check. Call with a Queen or King | 1/2 and 5/12 |
| Numbers | Always bet | Bet after a check. Call with 26 and up | 1/2 and 0.314 |

### Medium

Medium's bets are always strong, so fold more. Its checks are always weak, and it folds to any bet after checking, so bluff.

| Mode | Opponent goes first | Opponent goes second | Opponent's chips per hand, first / second |
|---|---|---|---|
| Faces | Bet a Jack or King. Check a Queen, and fold it to a bet | Bet after a check. Call only with a King | 1/6 and 1/3 |
| Numbers | Bet 1 to 38 and 70 to 100. Check 39 to 69, and fold them to a bet | Bet after a check. Call with 70 and up | 0.168 and 0.368 |

### Hard

When players take turns going first, the best the opponent can do is break even, and only by avoiding mistakes.

| Mode | Opponent goes first | Opponent goes second | Opponent's chips per hand, first / second |
|---|---|---|---|
| Faces | **Jack:** bet, or check and fold<br>**Queen:** check, then either<br>**King:** bet, or check and call | **Facing a bet:** fold a Jack, either with a Queen, call with a King<br>**After a check:** either with a Jack or Queen, bet a King | −1/18 and 1/18 |
| Numbers | **1 to 17:** bet, or check and fold<br>**18 to 50:** check, then either<br>**51:** check and call<br>**52 to 100:** bet, or check and call | **Facing a bet:** fold 1 to 11, either with 12 to 67, call with 68 and up<br>**After a check:** bet 1 to 16 and 52 to 100, check 18 to 50, either with 17 or 51 | −0.057 and 0.057 |

## License

Apache-2.0 — see [LICENSE](LICENSE).