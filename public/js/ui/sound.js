// Small sounds made on the spot, so there are no audio files to load.

let context;
let noise;

function start() {
  context ??= new AudioContext();
  if (context.state === 'suspended') context.resume();
  if (!noise) {
    noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
}

function burst({ at, length, attack = length * 0.25, type = 'bandpass', frequency, q, volume }) {
  const source = new AudioBufferSourceNode(context, { buffer: noise });
  const filter = new BiquadFilterNode(context, { type, frequency, Q: q });
  const gain = new GainNode(context, { gain: 0 });
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(gain).connect(context.destination);
  source.start(at, Math.random() * 0.2, length);
}

function ping({ at, frequency, length, volume }) {
  const tone = new OscillatorNode(context, { frequency });
  const gain = new GainNode(context, { gain: 0 });
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  tone.connect(gain).connect(context.destination);
  tone.start(at);
  tone.stop(at + length);
}

// A clay chip landing on another: a quick touch, then a fuller clack as it settles.
function clack(at, volume, pitch) {
  burst({ at, length: 0.02, attack: 0.001, type: 'lowpass', frequency: 2600, q: 0.7, volume });
  ping({ at, frequency: 1480 * pitch, length: 0.045, volume: volume * 0.4 });
  ping({ at, frequency: 2310 * pitch, length: 0.035, volume: volume * 0.3 });
  ping({ at, frequency: 3350 * pitch, length: 0.025, volume: volume * 0.14 });
}

function land(at, volume = 0.17) {
  const pitch = 0.93 + Math.random() * 0.14;
  clack(at, volume * 0.55, pitch * 1.12);
  clack(at + 0.018, volume, pitch * 0.92);
}

const SOUNDS = {
  slide: (at) => burst({ at, length: 0.24, frequency: 1700, q: 0.7, volume: 0.09 }),
  flip: (at) => burst({ at, length: 0.09, frequency: 2600, q: 0.9, volume: 0.12 }),
  tap: (at) => burst({ at, length: 0.07, frequency: 260, q: 1.2, volume: 0.35 }),
  chip: (at) => land(at + 0.4),
  chips: (at) => [0.38, 0.45, 0.51, 0.6].forEach((delay) => land(at + delay)),
};

export function createSound(on) {
  return {
    set on(value) {
      on = value;
      if (on) start();
    },
    get on() { return on; },
    play(name) {
      // Browsers stay silent until the first click or key press. Drop sounds until then.
      if (!on || navigator.userActivation?.hasBeenActive === false) return;
      start();
      SOUNDS[name](context.currentTime);
    },
  };
}
