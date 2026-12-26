// Draws the scene. CSS animates the changes.

import { CARDS, NAMES } from './game.js';

// Units from the table's center. Cards sit by their center, stacks by their bottom left.
const WIDE = {
  size: [950, 716],
  margins: [16, 16],
  card: 220,
  chip: 1,
  perStack: 5,
  cards: { you: [0, 192, 1], bot: [0, -234, 0.727], deck: [-288, -40, 0.47] },
  chips: { you: [-390, 266], bot: [112, -240], pot: [-30, -20], botBet: [54, -44], youBet: [-114, 4] },
  turnChip: { you: [130, 82], bot: [108, -192] },
};
const TALL = {
  size: [390, 604],
  margins: [60, 90],
  card: 196,
  chip: 0.78,
  perStack: 10,
  cards: { you: [49, 154, 1], bot: [0, -207, 0.612], deck: [-139, -53, 0.32] },
  chips: { you: [-167, 257], bot: [81, -187], pot: [-23, -33], botBet: [37, -51], youBet: [-83, -15] },
  turnChip: { you: [-165, 29], bot: [73, -145] },
};

const { body } = document;
const root = document.querySelector('#table');
const box = document.querySelector('#actions');
const buttons = box.querySelectorAll('button');
const says = document.querySelector('#says');

let layout;
let away;
let scene;
let refocus = false;

function add(className, html) {
  const el = document.createElement('div');
  el.className = className;
  el.innerHTML = html;
  root.append(el);
  return el;
}
const image = (name) => `<img src="img/${name}.svg" alt="" draggable="false">`;
const move = (el, x, y, rest = '') => { el.style.transform = `translate(${x}px, ${y}px) ${rest}`; };
const setVars = (el, vars) => { for (const name in vars) el.style.setProperty(`--${name}`, vars[name]); };

// Hidden from screen readers, which would read face-down cards too. main.js announces them instead.
const newCard = (who) => add(`card ${who}`, `<div class="tilt" aria-hidden="true"><div class="flip">
  <div class="face">${image('back')}</div>
  <div class="face front">${CARDS.map((card) => image(NAMES[card].toLowerCase())).join('')}<b></b><b></b><div class="number"></div><div class="sheen"></div></div>
</div></div>`);
const cards = { you: newCard('you'), bot: newCard('bot'), deck: newCard('deck') };
const turnChip = add('turn-chip', image('turn-chip'));
const chips = Array.from({ length: 20 }, () => add('chip', image('chip')));
const counts = {
  you: add('count', '<span class="unseen">Your chips: </span><b></b>'),
  bot: add('count', '<span class="unseen">Bot’s chips: </span><b></b>'),
};

function measure() {
  const tall = innerWidth < innerHeight * 0.9;
  layout = tall ? TALL : WIDE;
  const { size, margins: [above, below], card, chip } = layout;
  const room = innerHeight - above - below;
  const scale = Math.min(innerWidth / size[0], room / size[1]);
  away = innerHeight / scale + card * 1.5; // Off screen.
  body.classList.toggle('tall', tall);
  setVars(body, { x: `${innerWidth / 2}px`, y: `${above + room / 2}px`, s: scale, w: `${card}px`, k: chip });
}

function draw() {
  const { chip: k, perStack } = layout;

  for (const who in cards) {
    const el = cards[who];
    const side = who === 'you' ? 1 : -1;
    const spot = scene.place[who] ?? 'deck';
    const gone = spot === 'away';
    const [x, y, size] = layout.cards[gone ? who : spot];
    el.querySelectorAll('.front img').forEach((img, i) => { img.hidden = CARDS[i] !== scene.cards[who]; });
    el.querySelectorAll('b').forEach((letter) => { letter.textContent = scene.cards[who]; });
    el.querySelector('.number').textContent = scene.cards[who];
    el.classList.toggle('numbered', !CARDS.includes(scene.cards[who]));
    el.classList.toggle('up', !!scene.up[who]);
    el.classList.toggle('leaving', gone);
    if (gone) move(el, x + 90, side * away, `rotate(${side * 38}deg) scale(${size})`);
    else move(el, x, y - (scene.nudge === who ? side * 16 * k : 0), `rotate(0deg) scale(${size})`);
  }

  for (const spot in scene.chips) {
    const [x, y] = layout.chips[spot];
    scene.chips[spot].forEach((id, i) => {
      const { style } = chips[id];
      move(chips[id], x + Math.floor(i / perStack) * 66 * k, y - (40 + (i % perStack) * 9) * k);
      style.transitionDelay = `${(id % 4) * 45}ms`;
      style.zIndex = 10 + i;
    });
    if (!counts[spot]) continue;
    move(counts[spot], x, y + 6);
    counts[spot].lastChild.textContent = scene.chips[spot].length;
  }

  move(turnChip, ...layout.turnChip[scene.starter]);
  drawButtons();
}

function drawButtons() {
  const { actions, over } = scene;
  const hide = !over && !actions.length;
  const focused = document.activeElement;
  if (hide && box.contains(focused)) refocus = true;
  box.classList.toggle('away', hide);
  if (hide) return;
  box.classList.toggle('over', over);
  actions.forEach((action, i) => { buttons[i].textContent = action[0].toUpperCase() + action.slice(1); });
  // Keyboard players keep their place.
  if (refocus && focused === body) buttons[over ? 2 : 0].focus();
  refocus = false;
}

function drawStill() {
  body.classList.add('still');
  measure();
  draw();
  root.offsetWidth; // Applies the styles before animation returns.
  body.classList.remove('still');
}
addEventListener('resize', drawStill);

export function show(next, animate = true) {
  scene = next;
  if (animate) draw();
  else drawStill();
}

export const say = (text) => { says.textContent = text; };

// Your card leans toward the mouse.
const { you } = cards;
you.onpointermove = (event) => {
  if (event.pointerType !== 'mouse' || !scene.up.you) return;
  const { left, top, width, height } = you.getBoundingClientRect();
  const x = (event.clientX - left) / width;
  const y = (event.clientY - top) / height;
  you.classList.add('tilted');
  setVars(you, { rx: `${(0.5 - y) * 10}deg`, ry: `${(x - 0.5) * 14}deg`, mx: `${x * 100}%`, my: `${y * 100}%` });
};
you.onpointerleave = () => {
  you.classList.remove('tilted');
  setVars(you, { rx: '', ry: '' });
};
