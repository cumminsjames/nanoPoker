import { chooseAction } from './bots/bot.js';
import { LEVELS } from './bots/strategies.js';
import { CARDS } from './game/kuhn.js';
import {
  STARTING_CHIPS, TOTAL_CHIPS, act, actions, chips, dealt, isDone, isOver, isValidMatch, newMatch, nextHand, payOut, result, starter, turn,
} from './game/match.js';
import { shuffle } from './game/rng.js';
import { moveChips } from './ui/chips.js';
import { createSound } from './ui/sound.js';
import { load, save } from './ui/storage.js';
import { createTable } from './ui/table.js';

const NAMES = { J: 'Jack', Q: 'Queen', K: 'King' };
const EVEN = { you: STARTING_CHIPS, bot: STARTING_CHIPS, pot: 0, youBet: 0, botBet: 0 };

const saved = load();
const table = createTable();
const sound = createSound(saved.muted !== true);
let level = LEVELS.includes(saved.level) ? saved.level : 'medium';
let match = isValidMatch(saved.match) ? saved.match : null;

const remember = () => save({ level, muted: !sound.on, match });
const deal = () => dealt(shuffle(CARDS));

// What the table is showing. The match is always a step ahead of it.
let scene = {
  cards: dealt(CARDS),
  chips: moveChips({ you: Array.from({ length: TOTAL_CHIPS }, (_, i) => i), bot: [], pot: [], youBet: [], botBet: [] }, EVEN),
  place: { you: 'deck', bot: 'deck' },
  up: { you: false, bot: false },
  nudge: null,
  starter: 'you',
  actions: [],
  over: false,
};

function show(changes, options) {
  scene = { ...scene, ...changes };
  table.show(scene, options);
}
const chipsNow = () => moveChips(scene.chips, chips(match));

// Starting again abandons whatever was still playing out: its pauses never end.
let run = 0;
function pause(ms) {
  const mine = run;
  return new Promise((resolve) => {
    setTimeout(() => { if (mine === run) resolve(); }, ms);
  });
}

// Plays on until it is your turn, or the match is over.
async function playOn() {
  for (;;) {
    if (isDone(match)) {
      await finishHand();
      if (isOver(match)) return show({ over: true });
      await dealHand(nextHand(match, deal()));
    } else if (turn(match) === 'you') {
      return show({ actions: actions(match) });
    } else {
      // The same wait whatever the card, so timing gives nothing away.
      await pause(450 + Math.random() * 250);
      await take(chooseAction({ level, card: match.cards.bot, history: match.history }));
    }
  }
}

async function take(action) {
  const who = turn(match);
  match = act(match, action);
  remember();
  table.say(who === 'you' ? `You ${action}.` : `The bot ${action}s.`);

  if (action === 'fold') {
    sound.play('slide');
    show({ actions: [], place: { ...scene.place, [who]: 'away' }, up: { ...scene.up, [who]: false } });
    await pause(850);
  } else if (action === 'check') {
    sound.play('tap');
    show({ actions: [], nudge: who });
    await pause(200);
    show({ nudge: null });
    await pause(450);
  } else {
    sound.play('chip');
    show({ actions: [], chips: chipsNow() });
    await pause(650);
  }
}

async function finishHand() {
  if (match.paid) return;
  const { winner, folded } = result(match);
  if (folded === null) {
    sound.play('flip');
    show({ up: { you: true, bot: true } });
    table.say(`The bot shows the ${NAMES[match.cards.bot]}.`);
    await pause(1150);
  }
  match = payOut(match);
  remember();
  sound.play('chips');
  show({ chips: chipsNow() });
  table.say(`${winner === 'you' ? 'You take' : 'The bot takes'} the pot. You have ${scene.chips.you.length} chips.`);
  await pause(1200);
}

async function dealHand(next) {
  match = next;
  remember();
  sound.play('slide');
  show({ actions: [], nudge: null, over: false, place: { you: 'deck', bot: 'deck' }, up: { you: false, bot: false } });
  await pause(620);

  // All three cards are face down in one pile, so they can change unseen.
  show({ cards: match.cards, starter: starter(match) });
  await pause(60);
  sound.play('slide');
  sound.play('chip');
  show({ place: { you: 'you', bot: 'bot' }, chips: chipsNow() });
  await pause(500);
  sound.play('flip');
  show({ up: { you: true, bot: false } });
  table.say(`You have the ${NAMES[match.cards.you]}. ${starter(match) === 'you' ? 'You start.' : 'The bot starts.'}`);
  await pause(650);
}

async function startMatch() {
  run += 1;
  show({ chips: moveChips(scene.chips, EVEN) });
  await dealHand(newMatch(deal()));
  playOn();
}

// Puts a saved match straight back on the table.
function resume() {
  const done = isDone(match) ? result(match) : null;
  const place = { you: 'you', bot: 'bot' };
  if (done?.folded) place[done.folded] = 'away';
  show({
    cards: match.cards,
    chips: chipsNow(),
    place,
    up: { you: done?.folded !== 'you', bot: match.paid && done.folded === null },
    starter: starter(match),
  }, { animate: false });
  playOn();
}

table.onAction(async (action) => {
  if (!scene.actions.includes(action)) return;
  await take(action);
  playOn();
});

document.querySelector('#again').addEventListener('click', startMatch);

const levelButtons = [...document.querySelectorAll('[data-level]')];
function setLevel(next) {
  level = next;
  levelButtons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.level === level));
}
levelButtons.forEach((button) => button.addEventListener('click', () => {
  setLevel(button.dataset.level);
  remember();
}));
setLevel(level);

const soundButton = document.querySelector('#sound');
soundButton.setAttribute('aria-pressed', sound.on);
soundButton.addEventListener('click', () => {
  sound.on = !sound.on;
  soundButton.setAttribute('aria-pressed', sound.on);
  remember();
});

if (match) {
  resume();
} else {
  show({}, { animate: false });
  startMatch();
}
