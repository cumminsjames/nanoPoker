// Synthesized, so there are no audio files.

let context;
let noise;

function start() {
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();
  if (noise) return;
  noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
}

function fade(node, at, length, volume, attack) {
  const out = new GainNode(context, { gain: 0 });
  out.gain.setValueAtTime(attack ? 0 : volume, at);
  if (attack) out.gain.linearRampToValueAtTime(volume, at + attack);
  out.gain.exponentialRampToValueAtTime(0.0001, at + length);
  node.connect(out).connect(context.destination);
}

function burst(at, length, frequency, Q, volume, attack = length / 4, type = 'bandpass') {
  const source = new AudioBufferSourceNode(context, { buffer: noise });
  fade(source.connect(new BiquadFilterNode(context, { type, frequency, Q })), at, length, volume, attack);
  source.start(at, Math.random() * 0.2, length);
}

function ping(at, length, frequency, volume) {
  const tone = new OscillatorNode(context, { frequency });
  fade(tone, at, length, volume);
  tone.start(at);
  tone.stop(at + length);
}

function clack(at, volume, pitch) {
  burst(at, 0.02, 2600, 0.7, volume, 0.001, 'lowpass');
  ping(at, 0.045, 1480 * pitch, volume * 0.4);
  ping(at, 0.035, 2310 * pitch, volume * 0.3);
  ping(at, 0.025, 3350 * pitch, volume * 0.14);
}

// A chip lands on another: a light touch, then a fuller clack.
function land(at) {
  const pitch = 0.93 + Math.random() * 0.14;
  clack(at, 0.0935, pitch * 1.12);
  clack(at + 0.018, 0.17, pitch * 0.92);
}

const SOUNDS = {
  land,
  slide: (at) => burst(at, 0.24, 1700, 0.7, 0.09),
  flip: (at) => burst(at, 0.09, 2600, 0.9, 0.12),
  tap: (at) => burst(at, 0.07, 260, 1.2, 0.35),
  chip: (at) => land(at + 0.4),
  chips: (at) => [0.38, 0.45, 0.51, 0.6].forEach((delay) => land(at + delay)),
};

// With no name, only wakes the audio. Browsers mute pages until the first click.
export function play(name) {
  if (navigator.userActivation?.hasBeenActive === false) return;
  start();
  SOUNDS[name]?.(context.currentTime);
}
