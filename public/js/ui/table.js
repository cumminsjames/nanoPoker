// Draws the table. It holds no game state: main.js describes the scene, and
// CSS transitions animate from the last scene to the new one.

import { layoutFor } from './layout.js';

const FACES = { J: 'img/jack.svg', Q: 'img/queen.svg', K: 'img/king.svg' };
const PLACES = ['you', 'bot', 'deck'];

const $ = (selector) => document.querySelector(selector);

function add(parent, className, html = '') {
  const el = document.createElement('div');
  el.className = className;
  el.innerHTML = html;
  parent.append(el);
  return el;
}

const image = (src) => `<img src="${src}" alt="" draggable="false">`;

export function createTable() {
  const root = $('#table');
  const actionBox = $('#actions');
  const actionButtons = [...actionBox.children];
  const again = $('#again');
  const says = $('#says');
  let layout;
  let scene;
  let refocus = false;

  const cards = Object.fromEntries(PLACES.map((place) => {
    const el = add(root, 'card', `<div class="tilt"><div class="flip">
      <div class="face">${image('img/back.svg')}</div>
      <div class="face front">${Object.values(FACES).map(image).join('')}<span class="letter"></span><span class="letter"></span><div class="sheen"></div></div>
    </div></div>`);
    el.setAttribute('aria-hidden', 'true');
    return [place, el];
  }));
  const turnChip = add(root, 'turn-chip', image('img/turn-chip.svg'));
  const chips = Array.from({ length: 20 }, () => add(root, 'chip', image('img/chip.svg')));
  const counts = {
    you: add(root, 'count', '<span class="unseen">Your chips: </span><b></b>'),
    bot: add(root, 'count', '<span class="unseen">Bot’s chips: </span><b></b>'),
  };

  function showFace(el, card) {
    if (el.dataset.card === card) return;
    el.dataset.card = card;
    const names = Object.keys(FACES);
    el.querySelectorAll('.front img').forEach((img, i) => { img.hidden = names[i] !== card; });
    el.querySelectorAll('.letter').forEach((letter) => { letter.textContent = card; });
  }

  function cardTransform(who) {
    const place = who === 'deck' ? 'deck' : scene.place[who];
    if (place === 'away') {
      const [x, , size] = layout.cards[who];
      const side = who === 'you' ? 1 : -1;
      return `translate(${x + 90}px, ${side * layout.away}px) rotate(${side * 38}deg) scale(${size})`;
    }
    const [x, y, size] = layout.cards[place];
    const nudge = scene.nudge === who ? (who === 'you' ? -16 : 16) * layout.chipScale : 0;
    return `translate(${x}px, ${y + nudge}px) rotate(0deg) scale(${size})`;
  }

  function draw() {
    for (const who of PLACES) {
      const el = cards[who];
      showFace(el, scene.cards[who]);
      el.classList.toggle('up', who !== 'deck' && scene.up[who]);
      el.classList.toggle('undealt', who === 'deck');
      el.classList.toggle('leaving', scene.place[who] === 'away');
      el.style.transform = cardTransform(who);
    }

    const k = layout.chipScale;
    for (const [spot, ids] of Object.entries(scene.chips)) {
      const [x, y] = layout.chips[spot];
      ids.forEach((id, i) => {
        const el = chips[id];
        const stack = Math.floor(i / layout.perStack);
        const level = i % layout.perStack;
        el.style.transform = `translate(${x + stack * 66 * k}px, ${y - (40 + level * 9) * k}px)`;
        el.style.transitionDelay = `${(id % 4) * 45}ms`;
        el.style.zIndex = 10 + i;
      });
    }
    for (const who of ['you', 'bot']) {
      const [x, y] = layout.counts[who];
      counts[who].style.transform = `translate(${x}px, ${y}px)`;
      counts[who].querySelector('b').textContent = scene.chips[who].length;
    }

    const [x, y] = layout.turnChip[scene.starter];
    turnChip.style.transform = `translate(${x}px, ${y}px)`;

    drawActions();
    again.classList.toggle('ready', scene.over);
  }

  function drawActions() {
    const show = scene.actions.length > 0;
    if (!show && actionBox.contains(document.activeElement)) refocus = true;
    actionBox.classList.toggle('away', !show);
    if (!show) return;
    scene.actions.forEach((action, i) => {
      actionButtons[i].dataset.action = action;
      actionButtons[i].textContent = action[0].toUpperCase() + action.slice(1);
    });
    // Keyboard players keep their place when the buttons come back.
    if (refocus && document.activeElement === document.body) actionButtons[0].focus();
    refocus = false;
  }

  // Applies changes at once, with no animation.
  function still(change) {
    document.body.classList.add('still');
    change();
    void root.offsetWidth;
    document.body.classList.remove('still');
  }

  function measure() {
    layout = layoutFor(window.innerWidth, window.innerHeight);
    document.body.classList.toggle('tall', layout.tall);
    const { style } = document.body;
    style.setProperty('--x', `${layout.x}px`);
    style.setProperty('--y', `${layout.y}px`);
    style.setProperty('--s', layout.scale);
    style.setProperty('--w', `${layout.cardWidth}px`);
    const k = layout.chipScale;
    for (const el of chips) Object.assign(el.style, { width: `${60 * k}px`, height: `${40 * k}px` });
    for (const el of Object.values(counts)) el.style.width = `${60 * k}px`;
    Object.assign(turnChip.style, { width: `${90 * k}px`, height: `${64 * k}px` });
  }

  window.addEventListener('resize', () => still(() => {
    measure();
    if (scene) draw();
  }));
  measure();

  // Your card leans towards the pointer.
  const mine = cards.you;
  mine.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !mine.classList.contains('up')) return;
    const box = mine.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    mine.classList.add('tilted');
    mine.style.setProperty('--ry', `${(x - 0.5) * 14}deg`);
    mine.style.setProperty('--rx', `${(0.5 - y) * 10}deg`);
    // The front face is mirrored by the flip, but its contents are not.
    mine.style.setProperty('--mx', `${x * 100}%`);
    mine.style.setProperty('--my', `${y * 100}%`);
  });
  mine.addEventListener('pointerleave', () => {
    mine.classList.remove('tilted');
    mine.style.removeProperty('--rx');
    mine.style.removeProperty('--ry');
  });

  return {
    show(next, { animate = true } = {}) {
      scene = next;
      if (animate) draw();
      else still(draw);
    },
    say(text) { says.textContent = text; },
    onAction(handler) {
      actionButtons.forEach((button) => button.addEventListener('click', () => handler(button.dataset.action)));
    },
  };
}
