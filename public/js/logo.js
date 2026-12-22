// The logo is a solid chip: a face, a back, and thin layers for the edge.

const { PI, cos, max, min, sin } = Math;
const logo = document.querySelector('#logo button');

for (let z = 0.4; z < 12; z += 0.4) {
  const layer = document.createElement('i');
  layer.style.transform = `translateZ(${-z}px)`;
  logo.append(layer);
}

const clamp = (t) => min(1, max(0, t));
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));

// One slow turn, then a wobble that speeds up as it settles.
function pose(t) {
  const wobble = clamp((t - 0.42) / 0.58);
  const tilt = 38 * ease(4 * wobble) * (1 - wobble) ** 1.3;
  const angle = 2 * PI * (1.2 + 4 * wobble) * wobble;
  const scale = 1 + 0.12 * sin(PI * clamp(t / 0.62));
  return `scale(${scale}) rotate3d(${cos(angle)}, ${sin(angle)}, 0, ${tilt}deg) rotate3d(0.3, 1, 0, ${360 * ease(t / 0.6)}deg)`;
}
const transform = Array.from({ length: 121 }, (_, i) => pose(i / 120));

export function flip(sound) {
  if (logo.getAnimations().length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  logo.animate({ transform }, 1900);
  sound('slide');
  for (const ms of [1000, 1270, 1470, 1610, 1710]) setTimeout(sound, ms, 'land');
}
