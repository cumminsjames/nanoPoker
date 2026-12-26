<p align="center">
  <img src="assets/logo.svg" alt="Nano Poker logo" width="30%">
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
  - [Game modes](#game-modes)
- [How the bots play](#how-the-bots-play)
  - [Faces](#faces)
  - [Numbers](#numbers)
- [Deriving the optimal strategy](#deriving-the-optimal-strategy)
  - [Faces](#faces-1)
  - [Continuous version](#continuous-version)
  - [Numbers](#numbers-1)
- [How to beat the bots](#how-to-beat-the-bots)
  - [Easy](#easy)
  - [Medium](#medium)
  - [Hard](#hard)
- [License](#license)

## Introduction

> Kuhn poker is a simplified form of poker developed by Harold W. Kuhn as a simple model zero-sum two-player imperfect-information game, amenable to a complete game-theoretic analysis.
>
> — [Wikipedia](https://en.wikipedia.org/wiki/Kuhn_poker)

In other words, it is poker stripped down to its core: hidden cards, betting, and bluffing. A hand takes seconds to play, and the whole game is small enough to solve by hand. Yet optimal play still resembles real poker: a perfect player has to bluff with bad cards, call without being sure, and stay unpredictable by leaving some decisions to chance.

Nano Poker, available at [nanopoker.app](https://nanopoker.app), lets you play against three bots: Easy, Medium, and Hard. Hard plays optimally: if you take turns going first, no strategy can beat it on average over hands with betting.

## Game rules

Each hand of Nano Poker goes as follows:
1. Each player antes one chip and is dealt one card, which only they can see. The rest of the deck stays hidden.
2. The first player checks or bets one chip.
3. If the first player checks, the second player can also check or bet one chip.
4. Whoever faces a bet either folds, giving up the pot, or calls by matching the bet.
5. If nobody folds, there is a showdown: both cards are revealed, and the higher one takes the pot.

That leaves five ways a hand can go, shown here as a game tree. The chips show how much the winner gains:

<p align="center">
  <img src="assets/tree-rules.svg" alt="Game tree. The first player checks or bets, and the second player replies. After a check and a bet, the first player folds or calls." width="100%">
</p>

After a fold, neither card is revealed. The winner never learns what was folded, and the player who folded never learns whether the bet was a bluff, so each keeps some of their strategy hidden.

A match starts with 10 chips each, and the players take turns going first. It ends when one player has all 20. If a player antes their last chip, there is no betting and the hand goes straight to a showdown.

### Game modes

There are two game modes, Faces and Numbers. They share the same rules and differ only in the deck, which is reshuffled before every hand.

**Faces** is standard Kuhn poker, with three cards: a Jack, a Queen, and a King. Each player is dealt one, and the third stays hidden.

<p align="center">
  <img src="assets/jack.svg" alt="Jack" width="20%">
  <img src="assets/queen.svg" alt="Queen" width="20%">
  <img src="assets/king.svg" alt="King" width="20%">
</p>

**Numbers** has 100 cards, numbered 1 to 100. Each player is dealt one, and the other 98 stay hidden. It approximates continuous Kuhn poker, where each player gets a random number between 0 and 1.

## How the bots play

A bot sees only its own card and the betting so far. Easy and Medium play the same whether they go first or second. Hard is game-theory optimal, and plays differently going first and second.

### Faces

- **Easy** chooses randomly between its two options, with equal chances, whatever its card.
- **Medium** never bluffs. It bets or calls with a King, and checks or folds with a Jack or Queen.
- **Hard** always bets a King when it can, and sometimes bluffs with a Jack. With a Queen it never bets, but sometimes calls.

The game tree below shows how Hard plays each card. Each box shows the cards that take that action, with their probabilities underneath. Hard follows the first player's boxes when it goes first, and the second player's when it goes second:

<p align="center">
  <img src="assets/tree-faces.svg" alt="Game tree for Faces, with Hard's probability of taking each action. Opening the hand: a Jack bets 1/3 of the time, a Queen always checks, and a King always bets. After checking and facing a bet: a Jack always folds and a Queen calls 2/3 of the time. Going second after a check: a Jack bets 1/3 of the time, a Queen always checks, and a King always bets. Going second and facing a bet: a Jack always folds, a Queen calls 1/3 of the time, and a King always calls." width="100%">
</p>

The last fold or call has no King, because Hard always bets a King when it opens.

### Numbers

- **Easy** chooses randomly between its two options, with equal chances, whatever its card.
- **Medium** never bluffs. It bets or calls with 60 and up, and checks or folds with 59 and below.
- **Hard** bets its best cards, bluffs with its worst, and checks the ones in between.

The table below shows how Hard plays each card. Only the cards on the edge of a range mix two actions:

| Hard goes | Situation | Bets or calls | Checks or folds | Mixes |
|---|---|---|---|---|
| First | Opening the hand | **Bets** 1 to 10 and 69 to 100 | **Checks** 12 to 67 | 11: bet 11/12, check 1/12<br>68: bet 3/4, check 1/4 |
| First | You bet after Hard checks | **Calls** 35 to 68 | **Folds** 11 to 33 | 34: call 1/4, fold 3/4 |
| Second | You check | **Bets** 1 to 16 and 52 to 100 | **Checks** 18 to 50 | 17: bet 1/2, check 1/2<br>51: bet 1/2, check 1/2 |
| Second | You bet | **Calls** 35 to 100 | **Folds** 1 to 34 | |

The second row covers only 11 to 68, because Hard always bets its other cards when it opens.

The game tree below shows the same strategy. Each bar runs from card 1 on the left to card 100 on the right, and the filled part is the cards that take that action. The labels leave out the cards that mix:

<p align="center">
  <img src="assets/tree-numbers.svg" alt="Game tree for Numbers, with the range of cards that takes each action, as in the table above." width="100%">
</p>

## Deriving the optimal strategy

Kuhn poker is a two-player zero-sum game, so an optimal strategy is one half of a **Nash equilibrium**: a pair of strategies where neither player can gain by deviating. A player using one can't be beaten on average when players take turns going first.

To find it, we first eliminate **dominated strategies**, which are never better than some alternative and sometimes worse. The decisions that remain call for **mixed strategies**, which choose between actions at random. A player will only mix between actions with equal expected value, so each player's probabilities must make the other **indifferent**. This indifference principle gives us every probability we need.

### Faces

**Step 1: eliminate dominated strategies.**

- **Calling with a Jack** is strictly dominated by folding, because a Jack never wins a showdown.
- **Folding a King** to a bet is strictly dominated by calling, because a King never loses one.
- **Checking a King after a check** is weakly dominated by betting, which wins at least as much.
- **Betting a Queen** is then weakly dominated by checking. A Jack folds and a King calls, so a bet gains nothing against the worse card and loses more to the better one.

Five decisions survive, each with an unknown probability:

| Player | Card | Decision | Probability |
|---|---|---|---|
| First | Jack | Bluff when opening | $a$ |
| First | Queen | Call a bet after checking | $b$ |
| First | King | Bet when opening | $c$ |
| Second | Jack | Bluff after a check | $x$ |
| Second | Queen | Call an opening bet | $y$ |

No **pure strategy**, which always takes the same action with the same card, settles these. If a Jack never bluffed, a Queen would never call, so a Jack should always bluff. But if it always bluffed, a Queen would always call, so it should never bluff. We therefore solve for the probabilities that make each player indifferent.

**Step 2: solve for the probabilities.** We take four scenarios one at a time. In each, a player holds a known card and must be indifferent between two actions, so we set the expected values of those actions equal.

**Scenario 1: the first player has a Queen, checks, and faces a bet.** The second player holds a Jack, which bets with probability $x$, or a King, which always bets.

- **Fold:** $-1$.
- **Call:** win 2 against a Jack or lose 2 against a King, for $\frac{2x - 2}{x + 1}$.

Setting these equal:

$$\frac{2x - 2}{x + 1} = -1 \quad\Longrightarrow\quad \boxed{x = \frac{1}{3}}$$

**Scenario 2: the first player has a Jack and opens.** The second player holds a Queen, which calls with probability $y$, or a King, which always calls.

- **Check:** $-1$, because a Jack loses any showdown and folds to any bet.
- **Bet:** a Queen gives $(1 - y) - 2y = 1 - 3y$, and a King gives $-2$, for an average of $\frac{1 - 3y - 2}{2}$.

Setting these equal:

$$\frac{1 - 3y - 2}{2} = -1 \quad\Longrightarrow\quad \boxed{y = \frac{1}{3}}$$

**Scenario 3: the second player has a Queen and faces an opening bet.** The first player holds a Jack, which bets with probability $a$, or a King, which bets with probability $c$.

- **Fold:** $-1$.
- **Call:** win 2 against a Jack or lose 2 against a King, for $\frac{2a - 2c}{a + c}$.

Setting these equal:

$$\frac{2a - 2c}{a + c} = -1 \quad\Longrightarrow\quad \boxed{a = \frac{c}{3}}$$

**Scenario 4: the second player has a Jack after a check.** The first player holds a Queen, which always checks and then calls with probability $b$, or a King, which checks with probability $1 - c$ and then always calls.

- **Check:** $-1$, because a Jack loses the showdown.
- **Bet:** a Queen gives $(1 - b) - 2b = 1 - 3b$, and a King gives $-2$. Weighting these by how often each card checks, 1 and $1 - c$, gives $\frac{1 - 3b - 2(1 - c)}{2 - c}$.

Setting these equal:

$$\frac{1 - 3b - 2(1 - c)}{2 - c} = -1 \quad\Longrightarrow\quad \boxed{b = \frac{1 + c}{3}}$$

**Step 3: find $c$.** The last unknown is how often the first player should bet when opening with a King. The second player is equally likely to hold a Jack or a Queen, so we average the payoff of each action over the two:

- **Bet:** a Jack folds, for 1. A Queen calls with probability $y = \frac{1}{3}$, for $1 + \frac{1}{3}$. The average is $\frac{7}{6}$.
- **Check, then call:** a Queen checks, for 1. A Jack bluffs with probability $x = \frac{1}{3}$, for $1 + \frac{1}{3}$. The average is also $\frac{7}{6}$.

Therefore the King is indifferent whatever $c$ is, so $c$ can be **anything from 0 to 1**. The second player thus has one optimal strategy, while the first player has a whole family of them, one for each $c$. At $c = 0$, the fraction in scenario 3 is undefined, because the first player never opens with a King. A Queen would then call any opening bet, so a Jack never bluffs, and $a = \frac{c}{3} = 0$ still holds.

| $a$ | $b$ | $c$ | $x$ | $y$ |
|---|---|---|---|---|
| $\frac{c}{3}$ | $\frac{1 + c}{3}$ | 0 to 1 | $\frac{1}{3}$ | $\frac{1}{3}$ |

Every action is now a best response to the other player's strategy, so each member of the family gives a Nash equilibrium, and all of them have the same value. Hard plays the one with the most betting and bluffing, $c = 1$. When it goes first, it therefore always bets a King, bluffs with a Jack with probability $a = \frac{1}{3}$, and calls with a Queen with probability $b = \frac{2}{3}$. ∎

**Step 4: calculate the value of the game.** There are six equally likely deals. For each one, we multiply the first player's payoff in every possible line of play by its probability, then add them up. Eliminated actions never happen, so each deal has two or three lines:

| First | Second | Line of play | Probability | First player's payoff |
|---|---|---|---|---|
| Jack | Queen | Check, check | $1 - a$ | $-1$ |
| | | Bet, fold | $a(1 - y)$ | $+1$ |
| | | Bet, call | $ay$ | $-2$ |
| Jack | King | Check, bet, fold | $1 - a$ | $-1$ |
| | | Bet, call | $a$ | $-2$ |
| Queen | Jack | Check, check | $1 - x$ | $+1$ |
| | | Check, bet, fold | $x(1 - b)$ | $-1$ |
| | | Check, bet, call | $xb$ | $+2$ |
| Queen | King | Check, bet, fold | $1 - b$ | $-1$ |
| | | Check, bet, call | $b$ | $-2$ |
| King | Jack | Bet, fold | $c$ | $+1$ |
| | | Check, check | $(1 - c)(1 - x)$ | $+1$ |
| | | Check, bet, call | $(1 - c)x$ | $+2$ |
| King | Queen | Check, check | $1 - c$ | $+1$ |
| | | Bet, fold | $c(1 - y)$ | $+1$ |
| | | Bet, call | $cy$ | $+2$ |

Adding up each deal, then substituting $x = y = \frac{1}{3}$, $a = \frac{c}{3}$, and $b = \frac{1 + c}{3}$:

| First | Second | Expected payoff | In terms of $c$ | Hard, $c = 1$ |
|---|---|---|---|---|
| Jack | Queen | $-1 + 2a - 3ay$ | $-1 + \frac{c}{3}$ | $-\frac{2}{3}$ |
| Jack | King | $-1 - a$ | $-1 - \frac{c}{3}$ | $-\frac{4}{3}$ |
| Queen | Jack | $1 - 2x + 3xb$ | $\frac{2}{3} + \frac{c}{3}$ | 1 |
| Queen | King | $-1 - b$ | $-\frac{4}{3} - \frac{c}{3}$ | $-\frac{5}{3}$ |
| King | Jack | $1 + (1 - c)x$ | $\frac{4}{3} - \frac{c}{3}$ | 1 |
| King | Queen | $1 + cy$ | $1 + \frac{c}{3}$ | $\frac{4}{3}$ |
| **Total** | | | $\mathbf{-\frac{1}{3}}$ | $\mathbf{-\frac{1}{3}}$ |

The $c$ terms cancel, which confirms that every member of the family has the same value. Averaging over the six deals, the value of going first, in chips per hand, is

$$\frac{1}{6} \times \left(-\frac{1}{3}\right) = \boxed{-\frac{1}{18}}$$

Going second is worth $+\frac{1}{18}$.

### Continuous version

Numbers is easier to understand by first solving the continuous version, where each card is a random number between 0 and 1. The same method works, but here a pure strategy is enough. Instead of mixing with one card, a player can bluff the right amount by choosing how many cards to bluff with.

**Step 1: set up the cutoffs.** A **value bet** is a bet with a strong card, made in the hope that a worse card calls. Better cards gain more from value betting and calling, and the worst cards make the best bluffs, because they give up the least by not reaching a showdown for free. So we look for a strategy made of cutoffs. As in Faces, $a$, $b$, and $c$ belong to the first player, and $x$ and $y$ to the second. The second player also needs a cutoff $z$ for value bets, which in Faces was simply the King:

| Player | Decision | Bluff | Value bet or call |
|---|---|---|---|
| First | Opening | Bet below $a$ | Bet above $c$ |
| First | Facing a bet after checking | | Call above $b$ |
| Second | After a check | Bet below $x$ | Bet above $z$ |
| Second | Facing an opening bet | | Call above $y$ |

Before solving, we can work out the order of the cutoffs from what each bet is for:

- **A value bet only gains if some worse cards call it.** Each calling cutoff must therefore be below the value betting cutoff it faces, so $y < c$ and $b < z$.
- **A bluff only gains if some better cards fold to it.** Each calling cutoff must therefore be above the bluffing cutoff it faces, so $a < y$ and $x < b$.
- **The second player value bets more often.** After a check, the first player's cards above $c$ are ruled out. A second player holding $c$ then beats every card that could call, so betting is clearly better than checking, and the same is true just below $c$. The cutoff is therefore lower, so $z < c$.
- **The second player also bluffs more often.** Scenarios 1 and 4 below show that both players need one bluff for every three value bets. The second player has more value bets, so they need more bluffs, and $a < x$.

Together, these give $a < x < b < z < c$ and $a < y < c$.

The diagram below shows the cutoffs, with each betting player above the player who faces the bet. The striped cards can't face a bet after checking, because the first player already bet them. Only the order of the cutoffs matters for now. Step 2 finds their exact positions.

<p align="center">
  <img src="assets/cutoffs.svg" alt="Two pairs of bars, from card 0 to card 1. Opening, the first player bluffs below a, checks from a to c, and value bets above c. The second player calls an opening bet above y, which is between a and c. After a check, the second player bluffs below x, checks from x to z, and value bets above z. The first player, who then holds a card from a to c, calls above b, which is between x and z." width="100%">
</p>

**Step 2: solve for the cutoffs.** A player whose card is exactly on a cutoff must be indifferent between the two actions on either side of it. That gives six scenarios, one for each cutoff. The chance that a card falls in a range is the length of that range.

**Scenario 1: the first player has card $b$, checks, and faces a bet.** The second player bets a bluff with probability $x$, or a value bet with probability $1 - z$.

- **Fold:** $-1$.
- **Call:** win 2 against a bluff or lose 2 against a value bet, for $\frac{2x - 2(1 - z)}{x + 1 - z}$.

Setting these equal:

$$\frac{2x - 2(1 - z)}{x + 1 - z} = -1 \quad\Longrightarrow\quad \boxed{3x = 1 - z}$$

This is one bluff for every three value bets.

**Scenario 2: the first player has card $a$ and opens.**

- **Check:** $-1$, because they fold to a bet and lose to every card that checks.
- **Bet:** win 1 if the second player folds, with probability $y$, or lose 2 if the second player calls, for $y - 2(1 - y)$.

Setting these equal:

$$y - 2(1 - y) = -1 \quad\Longrightarrow\quad \boxed{y = \frac{1}{3}}$$

**Scenario 3: the first player has card $c$ and opens.** The second player's better cards win 2 either way, so only the second player's cards below $c$ matter.

- **Bet:** win 1 from the cards that fold and 2 from those that call, for $y + 2(c - y)$.
- **Check, then call:** win 2 from bluffs, 1 from cards that check, and 2 from value bets, for $2x + (z - x) + 2(c - z)$.

Setting these equal:

$$y + 2(c - y) = 2x + (z - x) + 2(c - z) \quad\Longrightarrow\quad z = x + y$$

Combining this with scenario 1 and $y = \frac{1}{3}$:

$$3x = \frac{2}{3} - x \quad\Longrightarrow\quad \boxed{x = \frac{1}{6}} \quad\text{and}\quad \boxed{z = \frac{1}{2}}$$

**Scenario 4: the second player has card $y$ and faces an opening bet.** The first player bets a bluff with probability $a$, or a value bet with probability $1 - c$.

- **Fold:** $-1$.
- **Call:** win 2 against a bluff or lose 2 against a value bet, for $\frac{2a - 2(1 - c)}{a + 1 - c}$.

Setting these equal gives the same ratio as in scenario 1:

$$\frac{2a - 2(1 - c)}{a + 1 - c} = -1 \quad\Longrightarrow\quad \boxed{3a = 1 - c}$$

**Scenario 5: the second player has card $z$ after a check.** The first player holds a card from $a$ to $c$. Betting changes the result only when the first player calls, which they do from $b$ to $c$:

- It wins an extra chip from the worse cards that call, $b$ to $z$.
- It loses an extra chip to the better cards that call, $z$ to $c$.

Setting these equal:

$$z - b = c - z \quad\Longrightarrow\quad \boxed{b + c = 2z = 1}$$

**Scenario 6: the second player has card $x$ after a check.** Again, compare betting with checking:

- It gains 2 chips against the better cards that fold, $x$ to $b$, by winning 1 instead of losing 1.
- It loses an extra chip to the cards that call, $b$ to $c$.

Setting these equal:

$$2(b - x) = c - b \quad\Longrightarrow\quad 3b = c + \frac{1}{3}$$

Combining this with $b + c = 1$ gives $b$ and $c$, and scenario 4 then gives $a$:

$$\boxed{b = \frac{1}{3}} \qquad \boxed{c = \frac{2}{3}} \qquad \boxed{a = \frac{1}{9}}$$

The full solution is:

| $a$ | $b$ | $c$ | $x$ | $y$ | $z$ |
|---|---|---|---|---|---|
| $\frac{1}{9}$ | $\frac{1}{3}$ | $\frac{2}{3}$ | $\frac{1}{6}$ | $\frac{1}{3}$ | $\frac{1}{2}$ |

**Step 3: verify the equilibrium.** So far, we have only made the cards at the cutoffs indifferent. We also need every other card's action to be a best response. For a player with card $p$, let the *advantage* be the expected value of betting or calling, minus that of checking or folding. Betting or calling is right when it is positive, checking or folding is right when it is negative, and either is right when it is 0.

The graphs below show the advantage for every card, with the solution's action underneath. The tables after them give the exact values:

<p align="center">
  <img src="assets/advantage.svg" alt="Four graphs of the advantage by card, one for each decision, as in the tables below. The solution bets or calls only where the advantage is positive or zero, and checks or folds only where it is negative or zero." width="100%">
</p>

**First player, opening.** Checking is followed by the better of folding and calling.

| Card $p$ | Advantage of betting | Sign | Solution |
|---|---|---|---|
| 0 to $\frac{1}{6}$ | $0$ | Zero | Bet below $\frac{1}{9}$, then check |
| $\frac{1}{6}$ to $\frac{1}{3}$ | $\frac{1}{3} - 2p$ | Negative | Check |
| $\frac{1}{3}$ to $\frac{1}{2}$ | $2p - 1$ | Negative | Check |
| $\frac{1}{2}$ to 1 | $0$ | Zero | Check below $\frac{2}{3}$, then bet |

**First player, facing a bet after checking.** Cards from $\frac{1}{6}$ to $\frac{1}{2}$ beat every bluff and lose to every value bet, so they are all as indifferent as the card at $b$.

| Card $p$ | Advantage of calling | Sign | Solution |
|---|---|---|---|
| 0 to $\frac{1}{6}$ | $6p - 1$ | Negative | Fold |
| $\frac{1}{6}$ to $\frac{1}{2}$ | $0$ | Zero | Fold below $\frac{1}{3}$, then call |
| $\frac{1}{2}$ to 1 | $6p - 3$ | Positive | Call |

**Second player, after a check.** The first player holds a card from $\frac{1}{9}$ to $\frac{2}{3}$.

| Card $p$ | Advantage of betting | Sign | Solution |
|---|---|---|---|
| 0 to $\frac{1}{9}$ | $\frac{1}{5}$ | Positive | Bet |
| $\frac{1}{9}$ to $\frac{1}{3}$ | $\frac{3 - 18p}{5}$ | Positive below $\frac{1}{6}$, then negative | Bet below $\frac{1}{6}$, then check |
| $\frac{1}{3}$ to $\frac{2}{3}$ | $\frac{18p - 9}{5}$ | Negative below $\frac{1}{2}$, then positive | Check below $\frac{1}{2}$, then bet |
| $\frac{2}{3}$ to 1 | $\frac{3}{5}$ | Positive | Bet |

**Second player, facing an opening bet.** Cards from $\frac{1}{9}$ to $\frac{2}{3}$ beat every bluff and lose to every value bet, so they are all as indifferent as the card at $y$.

| Card $p$ | Advantage of calling | Sign | Solution |
|---|---|---|---|
| 0 to $\frac{1}{9}$ | $9p - 1$ | Negative | Fold |
| $\frac{1}{9}$ to $\frac{2}{3}$ | $0$ | Zero | Fold below $\frac{1}{3}$, then call |
| $\frac{2}{3}$ to 1 | $9p - 6$ | Positive | Call |

In every row, the solution's action matches the sign. Every action is therefore a best response, so this is a Nash equilibrium. ∎

**Step 4: calculate the value of the game.** This time we split the hands by the first player's card $p$. Where several actions are tied for best, we can use any of them, so three ranges are enough:

| First player's card | Line of play | Probability | First player's payoff |
|---|---|---|---|
| 0 to $\frac{1}{6}$, checking and folding | Check, check | $\frac{1}{3}$ | $-1$ |
| | Check, bet, fold | $\frac{2}{3}$ | $-1$ |
| $\frac{1}{6}$ to $\frac{1}{2}$, checking and folding | Check, check, against a worse card | $p - \frac{1}{6}$ | $+1$ |
| | Check, check, against a better card | $\frac{1}{2} - p$ | $-1$ |
| | Check, bet, fold | $\frac{2}{3}$ | $-1$ |
| $\frac{1}{2}$ to 1, betting | Bet, fold | $\frac{1}{3}$ | $+1$ |
| | Bet, call, against a worse card | $p - \frac{1}{3}$ | $+2$ |
| | Bet, call, against a better card | $1 - p$ | $-2$ |

Each expected payoff is a straight line in $p$, so its average over a range is its value at the midpoint. Multiplying by the width of the range gives its share of the total:

| First player's card | Expected payoff | Average | Width | Average × width |
|---|---|---|---|---|
| 0 to $\frac{1}{6}$ | $-1$ | $-1$ | $\frac{1}{6}$ | $-\frac{1}{6}$ |
| $\frac{1}{6}$ to $\frac{1}{2}$ | $2p - \frac{4}{3}$ | $-\frac{2}{3}$ | $\frac{1}{3}$ | $-\frac{2}{9}$ |
| $\frac{1}{2}$ to 1 | $4p - \frac{7}{3}$ | $\frac{2}{3}$ | $\frac{1}{2}$ | $\frac{1}{3}$ |
| **Total** | | | **1** | $\mathbf{-\frac{1}{18}}$ |

Going first is worth $-\frac{1}{18}$ of a chip per hand, exactly the same as in Faces.

### Numbers

Numbers has the same structure as the continuous version, but with 100 cards dealt without replacement. That changes two things: a player's own card can't be in the other player's hand, which shifts the cutoffs slightly, and a cutoff can fall partway through a card, which makes that card mix.

**Step 1: set up the cutoffs.** We use the same six cutoffs, now measured in cards. For example, $a$ is how many of the lowest cards the first player bluffs with, and $100 - c$ is how many of the highest cards they value bet. If $a$ were $10\frac{1}{2}$, they would always bet 1 to 10, and bet 11 half the time.

**Step 2: solve for the cutoffs.** The same six scenarios apply, using the card at each cutoff. The other player holds one of the remaining 99 cards, so we count cards instead of measuring lengths.

**Scenario 1: the first player has the card at $b$, checks, and faces a bet.** The second player bets with $x$ bluffs and $100 - z$ value bets.

- **Fold:** $-1$.
- **Call:** win 2 against a bluff or lose 2 against a value bet, for $\frac{2x - 2(100 - z)}{x + 100 - z}$.

Setting these equal:

$$\frac{2x - 2(100 - z)}{x + 100 - z} = -1 \quad\Longrightarrow\quad \boxed{3x = 100 - z}$$

**Scenario 2: the first player has the card at $a$ and opens.** Their own card is one of the lowest $y$, so only $y - 1$ of the second player's possible cards fold, while $100 - y$ call.

- **Check:** $-1$, because they fold to a bet and lose to every card that checks.
- **Bet:** win 1 from each card that folds and lose 2 to each card that calls, for $\frac{(y - 1) - 2(100 - y)}{99}$.

Setting these equal:

$$\frac{(y - 1) - 2(100 - y)}{99} = -1 \quad\Longrightarrow\quad \boxed{y = 34}$$

This is a whole number, so the second player never mixes when facing an opening bet.

**Scenario 3: the first player has the card at $c$ and opens.** Call their card $n$. Again, the second player's better cards win 2 either way, so we count the first player's winnings from the $n - 1$ worse cards.

- **Bet:** win 1 from the cards that fold and 2 from those that call, for $y + 2(n - 1 - y)$.
- **Check, then call:** win 2 from bluffs, 1 from cards that check, and 2 from value bets, for $2x + (z - x) + 2(n - 1 - z)$.

Setting these equal gives the same result as before:

$$y + 2(n - 1 - y) = 2x + (z - x) + 2(n - 1 - z) \quad\Longrightarrow\quad z = x + y$$

Combining this with scenario 1 and $y = 34$:

$$3x = 66 - x \quad\Longrightarrow\quad \boxed{x = 16\tfrac{1}{2}} \quad\text{and}\quad \boxed{z = 50\tfrac{1}{2}}$$

The second player therefore mixes with 17 and 51 after a check.

**Scenario 4: the second player has the card at $y$ and faces an opening bet.** The first player bets with $a$ bluffs and $100 - c$ value bets, so as in scenario 1:

$$\boxed{3a = 100 - c}$$

**Scenario 5: the second player has a 51 after a check.** Betting changes the result only when the first player calls, which they do from $b$ to $c$:

- It wins an extra chip from the worse cards that call, up to 50. There are $50 - b$ of them.
- It loses an extra chip to the better cards that call, from 52. There are $c - 51$ of them.

Setting these equal:

$$50 - b = c - 51 \quad\Longrightarrow\quad \boxed{b + c = 101}$$

**Scenario 6: the second player has a 17 after a check.** Again, compare betting with checking:

- It gains 2 chips against each better card that folds, from 18. There are $b - 17$ of them.
- It loses an extra chip to each card that calls. There are $c - b$ of them.

Setting these equal:

$$2(b - 17) = c - b \quad\Longrightarrow\quad 3b = c + 34$$

Combining this with $b + c = 101$ gives $b$ and $c$, and scenario 4 then gives $a$:

$$\boxed{b = 33\tfrac{3}{4}} \qquad \boxed{c = 67\tfrac{1}{4}} \qquad \boxed{a = 10\tfrac{11}{12}}$$

The full solution is close to 100 times the continuous one:

| | $a$ | $b$ | $c$ | $x$ | $y$ | $z$ |
|---|---|---|---|---|---|---|
| Continuous $\times 100$ | 11.1 | 33.3 | 66.7 | 16.7 | 33.3 | 50 |
| Numbers | $10\frac{11}{12}$ | $33\frac{3}{4}$ | $67\frac{1}{4}$ | $16\frac{1}{2}$ | 34 | $50\frac{1}{2}$ |
| Card that mixes | 11 | 34 | 68 | 17 | None | 51 |
| Chance it bets or calls | $\frac{11}{12}$ | $\frac{1}{4}$ | $\frac{3}{4}$ | $\frac{1}{2}$ | | $\frac{1}{2}$ |

**Step 3: verify the equilibrium.** We compare the actions for every card, as in [step 3 of the continuous version](#continuous-version), but adding up over the 99 cards the other player could hold. The pattern is the same, with ties in the same places:

| Decision | Betting or calling is better | Tied | Checking or folding is better |
|---|---|---|---|
| First player, opening | | 1 to 17, 52 to 100 | 18 to 51 |
| First player, facing a bet after checking | 51 to 100 | 18 to 50 | 1 to 17 |
| Second player, after a check | 1 to 16, 52 to 100 | 17, 51 | 18 to 50 |
| Second player, facing an opening bet | 68 to 100 | 12 to 67 | 1 to 11 |

The solution always takes the better action, and the cards that mix (11, 34, 68, 17, and 51) are all tied where they mix. Every action is therefore a best response, so this is a Nash equilibrium, and it is exactly how Hard plays. ∎

**Step 4: calculate the value of the game.** We split the hands by the first player's card $n$, and count how many of the second player's 99 possible cards lead to each line of play. A card that mixes counts as a fraction. Where several actions are tied for best, we can again use any of them:

| First player's card | Line of play | Cards out of 99 | First player's payoff |
|---|---|---|---|
| 1 to 17, checking and folding | Any | 99 | $-1$ |
| 18 to 50, checking and folding | Check, check, against a worse card | $n - 17\frac{1}{2}$ | $+1$ |
| | Check, check, against a better card | $50\frac{1}{2} - n$ | $-1$ |
| | Check, bet, fold | 66 | $-1$ |
| 51, checking and calling | Check, bet, call, against a bluff | $16\frac{1}{2}$ | $+2$ |
| | Check, check, against a worse card | $33\frac{1}{2}$ | $+1$ |
| | Check, bet, call, against a better card | 49 | $-2$ |
| 52 to 100, betting | Bet, fold | 34 | $+1$ |
| | Bet, call, against a worse card | $n - 35$ | $+2$ |
| | Bet, call, against a better card | $100 - n$ | $-2$ |

Adding up each range gives the first player's total over those 99 cards. It is a straight line in $n$, so its average is its value at the middle card:

| First player's card | Total over 99 cards | Average | Number of cards | Average × number |
|---|---|---|---|---|
| 1 to 17 | $-99$ | $-99$ | 17 | $-1683$ |
| 18 to 50 | $2n - 134$ | $-66$ | 33 | $-2178$ |
| 51 | $-31\frac{1}{2}$ | $-31\frac{1}{2}$ | 1 | $-31\frac{1}{2}$ |
| 52 to 100 | $4n - 236$ | 68 | 49 | 3332 |
| **Total** | | | **100** | $\mathbf{-560\frac{1}{2}}$ |

There are $100 \times 99 = 9900$ equally likely deals, so the value of going first, in chips per hand, is

$$\frac{-560\tfrac{1}{2}}{9900} = \boxed{-\frac{1121}{19800}} \approx -0.057$$

That is slightly worse than the $-\frac{1}{18}$, or about $-0.056$, of Faces and the continuous version.

## How to beat the bots

This section works out how you should play to win as many chips as possible against each bot. The bots play fixed strategies, so we can find your best reply by comparing the expected value of each action you could take. Some choices are tied. For Easy and Medium, the tables give one simple best strategy. For Hard, the table lists every best choice, and "either" means that both are equally good.

### Easy

Easy makes every decision at random, so its actions tell you nothing about its card. Your chance of winning a showdown, $w$, therefore stays the same all hand. Let $s = 2w - 1$ be your average result, from $-1$ to $1$, when a showdown is worth one chip.

**You go first.** Easy replies to a bet or a check with a 50/50 choice:

| Your play | Expected value |
|---|---|
| Bet | $\frac{1}{2}(1) + \frac{1}{2}(2s) = \frac{1}{2} + s$ |
| Check, then fold | $\frac{1}{2}(s) + \frac{1}{2}(-1) = \frac{s}{2} - \frac{1}{2}$ |
| Check, then call | $\frac{1}{2}(s) + \frac{1}{2}(2s) = \frac{3s}{2}$ |

Betting beats checking and folding by $1 + \frac{s}{2}$, which is always positive. It beats checking and calling by $\frac{1 - s}{2}$, which is never negative, and is 0 only with the best card. So you should always bet.

**You go second, after a check.** Betting is worth $\frac{1}{2} + s$ and checking is worth $s$, so betting is always better by $\frac{1}{2}$. Again, you should always bet.

**You go second, facing a bet.** Calling is worth $2s$ and folding is worth $-1$, so you should call when $s > -\frac{1}{2}$, which means $w > \frac{1}{4}$.

- **Faces:** $w$ is 0 with a Jack, $\frac{1}{2}$ with a Queen, and 1 with a King, so call with a Queen or King.
- **Numbers:** card $n$ beats $n - 1$ of the other 99 cards, so $w = \frac{n - 1}{99}$. This is above $\frac{1}{4}$ when $n > 25\frac{3}{4}$, so call with 26 and up.

**Your chips per hand.** Over all your cards, $s$ averages 0, so betting is worth $\frac{1}{2}$ whether you go first or bet after a check. Facing a bet, the best reply averages $\frac{-1 + 0 + 2}{3} = \frac{1}{3}$ in Faces and $\frac{17}{132}$ in Numbers. Easy checks and bets equally often, so going second is worth $\frac{1}{2}\left(\frac{1}{2} + \frac{1}{3}\right) = \frac{5}{12}$ in Faces and $\frac{1}{2}\left(\frac{1}{2} + \frac{17}{132}\right) = \frac{83}{264} \approx 0.314$ in Numbers.

**The best strategy against Easy** is therefore:

| Mode | You go first | You go second | Your chips per hand, first / second |
|---|---|---|---|
| Faces | Always bet | Bet after a check. Call with a Queen or King | 1/2 and 5/12 |
| Numbers | Always bet | Bet after a check. Call with 26 and up | 1/2 and 0.314 |

### Medium

Medium bets or calls with its strong cards, and checks or folds with its weak ones. Its actions therefore tell you which kind of card it has.

**You go first, in Faces.** Medium's only strong card is the King. These are the expected values of each play, with the best in bold:

| Your card | Bet | Check, then fold | Check, then call |
|---|---|---|---|
| Jack | $\mathbf{-\frac{1}{2}}$ | $-1$ | $-\frac{3}{2}$ |
| Queen | $-\frac{1}{2}$ | $\mathbf{0}$ | $-\frac{1}{2}$ |
| King | $\mathbf{1}$ | $\mathbf{1}$ | $\mathbf{1}$ |

So bet a Jack or King, and check and fold a Queen. The best plays average $\frac{1}{3}\left(-\frac{1}{2} + 0 + 1\right) = \frac{1}{6}$ of a chip per hand.

**You go first, in Numbers.** Medium's strong cards are 60 to 100. Call your card $n$, and add up your chips over the 99 cards it could hold:

| Your card | Bet | Check, then fold | Check, then call |
|---|---|---|---|
| 1 to 59 | $-24$ | $2n - 101$ | $2n - 142$ |
| 60 to 100 | $4n - 261$ | $19$ | $4n - 261$ |

- **1 to 59:** folding is always better than calling, and betting beats both when $-24 > 2n - 101$, or $n < 38\frac{1}{2}$. So bet 1 to 38, and check and fold 39 to 59.
- **60 to 100:** betting beats checking and folding when $4n - 261 > 19$, or $n > 70$, and ties at 70. So check and fold 60 to 69, and bet 70 to 100. Checking and calling ties with betting for these cards, but never beats it.

Adding up the best plays gives $1664$ over $100 \times 99 = 9900$ deals, or about $0.168$ of a chip per hand.

**You go second, after a check.** Medium is weak and folds to any bet, so betting always wins 1. Checking can never win more than that, so you should always bet.

**You go second, facing a bet.** Medium is strong:

- **Faces:** it must have the King, so calling loses 2 and folding loses 1. Always fold.
- **Numbers:** it has 60 or higher. With 59 or lower, you can't win, so fold. With a higher card, 40 strong cards are left: $n - 60$ that you beat and $100 - n$ that beat you. Over these, calling is worth $2(n - 60) - 2(100 - n) = 4n - 320$ and folding is worth $-40$. Calling is better when $n > 70$ and ties at 70, so call with 70 and up.

**Your chips per hand going second.** In Faces, you win 1 unless Medium has the King, when you lose 1, for $\frac{2}{3} - \frac{1}{3} = \frac{1}{3}$ of a chip per hand. In Numbers, adding up the best plays gives $3642$ over 9900 deals, or about $0.368$.

**The best strategy against Medium** is therefore:

| Mode | You go first | You go second | Your chips per hand, first / second |
|---|---|---|---|
| Faces | Bet a Jack or King. Check a Queen, and fold it to a bet | Bet after a check. Always fold to a bet, because it is always a King | 1/6 and 1/3 |
| Numbers | Bet 1 to 38 and 70 to 100. Check 39 to 69, and fold them to a bet | Bet after a check. Call with 70 and up | 0.168 and 0.368 |

### Hard

When you and the bot take turns going first, the best you can do on average over hands with betting is break even, and only by avoiding mistakes. Your best replies come from [deriving the optimal strategy](#deriving-the-optimal-strategy). Hard plays its side of a Nash equilibrium, which leaves you indifferent in many situations, and those are the choices marked "either" or joined by "or" below. Everywhere else, only one action is a best response. The best strategy against Hard is therefore:

| Mode | You go first | You go second | Your chips per hand, first / second |
|---|---|---|---|
| Faces | **Jack:** bet, or check and fold<br>**Queen:** check, then either<br>**King:** bet, or check and call | **Facing a bet:** fold a Jack, either with a Queen, call with a King<br>**After a check:** either with a Jack or Queen, bet a King | −1/18 and 1/18 |
| Numbers | **1 to 17:** bet, or check and fold<br>**18 to 50:** check, then either<br>**51:** check and call<br>**52 to 100:** bet, or check and call | **Facing a bet:** fold 1 to 11, either with 12 to 67, call with 68 and up<br>**After a check:** bet 1 to 16 and 52 to 100, check 18 to 50, either with 17 or 51 | −0.057 and 0.057 |

## License

Apache-2.0 — see [LICENSE](LICENSE).