import { BOTS, choose } from './bot.js';
import {
  CARDS, DECKS, NAMES, act, actions, chips, deal, isDone, isOver, isValid, moveChips, newMatch, nextHand, payOut, result, starter, turn,
} from './game.js';
import { flip } from './logo.js';
import { play } from './sound.js';
import { say, show as draw } from './table.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

let saved = {};
try { saved = JSON.parse(localStorage.nanopoker) ?? {}; } catch { /* Nothing saved. */ }
let level = Object.hasOwn(BOTS, saved.level) ? saved.level : 'easy';
let muted = saved.muted === true;
let match = isValid(saved.match) ? saved.match : null;
let mode = DECKS.numbers.includes(match?.cards.you) ? 'numbers' : 'faces';

function save() {
  try { localStorage.nanopoker = JSON.stringify({ level, muted, match }); } catch { /* Storage blocked. */ }
}

const EVEN = { you: 10, bot: 10, pot: 0, youBet: 0, botBet: 0 };
const IN_DECK = { you: 'deck', bot: 'deck' };
const IN_PLAY = { you: 'you', bot: 'bot' };
const FACE_DOWN = { you: false, bot: false };

// What the table shows. The match runs a step ahead.
let scene = {
  cards: { you: CARDS[0], bot: CARDS[1], deck: CARDS[2] },
  chips: moveChips({ you: [...Array(20).keys()], bot: [], pot: [], youBet: [], botBet: [] }, EVEN),
  place: IN_DECK,
  up: FACE_DOWN,
  nudge: null,
  starter: 'you',
  actions: [],
  over: false,
};
const show = (changes, animate) => draw(scene = { ...scene, ...changes }, animate);
const chipsNow = () => moveChips(scene.chips, chips(match));
const nameOf = (card) => NAMES[card] ?? card;
const yourCard = () => `You have the ${nameOf(match.cards.you)}.`;
const yourChips = () => {
  const { length } = scene.chips.you;
  return `You have ${length} ${length === 1 ? 'chip' : 'chips'}.`;
};
const sound = (name) => { if (!muted) play(name); };
document.addEventListener('click', () => sound()); // Any click wakes the audio.

// A new match abandons the old one: its pauses never end.
let run = 0;
function pause(ms) {
  const mine = run;
  return new Promise((resolve) => { setTimeout(() => { if (mine === run) resolve(); }, ms); });
}

async function playOn() {
  for (;;) {
    if (isDone(match)) {
      await finishHand();
      if (isOver(match)) return show({ over: true });
      await dealHand(nextHand(match, deal(mode)));
    } else if (turn(match) === 'you') {
      return show({ actions: actions(match) });
    } else {
      await pause(450 + Math.random() * 250); // Never depends on the card.
      await take(choose(level, match.cards.bot, match.history));
    }
  }
}

async function take(action) {
  const who = turn(match);
  match = act(match, action);
  save();
  say(who === 'you' ? `You ${action}.` : `The bot ${action}s.`);

  if (action === 'fold') {
    sound('slide');
    show({ actions: [], place: { ...scene.place, [who]: 'away' }, up: { ...scene.up, [who]: false } });
    await pause(850);
  } else if (action === 'check') {
    sound('tap');
    show({ actions: [], nudge: who });
    await pause(200);
    show({ nudge: null });
    await pause(450);
  } else {
    sound('chip');
    show({ actions: [], chips: chipsNow() });
    await pause(650);
  }
}

async function finishHand() {
  if (match.paid) return;
  const { winner, folded } = result(match);
  if (!folded) {
    sound('flip');
    show({ up: { you: true, bot: true } });
    say(`The bot shows the ${nameOf(match.cards.bot)}.`);
    await pause(1150);
  }
  match = payOut(match);
  save();
  sound('chips');
  show({ chips: chipsNow() });
  say(`${winner === 'you' ? 'You take' : 'The bot takes'} the pot. ${yourChips()}`);
  await pause(1200);
}

async function dealHand(next) {
  match = next;
  save();
  sound('slide');
  show({ actions: [], nudge: null, over: false, place: IN_DECK, up: FACE_DOWN });
  await pause(620);

  // Face down in one pile, so the faces can change unseen.
  show({ cards: match.cards, starter: starter(match) });
  await pause(60);
  sound('slide');
  sound('chip');
  show({ place: IN_PLAY, chips: chipsNow() });
  await pause(500);
  sound('flip');
  show({ up: { you: true, bot: false } });
  say(`${yourCard()} ${starter(match) === 'you' ? 'You start.' : 'The bot starts.'}`);
  await pause(650);
}

async function startMatch() {
  run++;
  show({ chips: moveChips(scene.chips, EVEN) });
  await dealHand(newMatch(deal(mode)));
  playOn();
}

function resume() {
  const folded = isDone(match) && result(match).folded;
  show({
    cards: match.cards,
    chips: chipsNow(),
    place: folded ? { ...IN_PLAY, [folded]: 'away' } : IN_PLAY,
    up: { you: folded !== 'you', bot: match.paid && !folded },
    starter: starter(match),
  }, false);
  const facing = turn(match) === 'you' && match.history;
  say(`${yourCard()} ${yourChips()}${facing ? ` The bot ${facing.endsWith('b') ? 'bets' : 'checks'}.` : ''}`);
  playOn();
}

$$('.move').forEach((button, i) => {
  button.onclick = async () => {
    const action = scene.actions[i];
    if (!action) return;
    await take(action);
    playOn();
  };
});

const menu = $('#menu');
$$('[data-again]').forEach((button) => {
  button.onclick = () => {
    menu.hidePopover();
    startMatch();
  };
});

$('#logo button').onclick = () => flip(sound);

const rules = $('#rules');
$('#rules-button').onclick = () => {
  menu.hidePopover();
  rules.showModal();
};
rules.onclick = ({ target }) => { if (target === rules || target.closest('.close')) rules.close(); };
rules.onclose = () => $('#menu-button').focus();

const showSettings = () => {
  document.body.classList.toggle('numbers', mode === 'numbers');
  $$('[data-mode]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.mode === mode));
  $$('[data-level]').forEach((button) => button.setAttribute('aria-pressed', button.dataset.level === level));
  $('#sound').setAttribute('aria-pressed', !muted);
};
$$('[data-level]').forEach((button) => {
  button.onclick = () => {
    level = button.dataset.level;
    showSettings();
    save();
  };
});
$$('[data-mode]').forEach((button) => {
  button.onclick = () => {
    if (button.dataset.mode === mode) return;
    mode = button.dataset.mode;
    showSettings();
    startMatch();
  };
});
$('#sound').onclick = () => {
  muted = !muted;
  sound();
  showSettings();
  save();
};
showSettings();

if (match) {
  resume();
} else {
  show({}, false);
  startMatch();
}
