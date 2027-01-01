import { pick, rng } from '../lib/random.js';

// The schema stores no audio, so every track is composed from its name.
// Same seed, same song: which makes seeking and waveforms trivial and honest.

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
};

const STYLES = {
  'dream pop': { bpm: [84, 98], scales: ['major', 'lydian'], drums: 'soft', lead: 'bell', sevenths: true },
  'indie rock': { bpm: [112, 128], scales: ['major', 'mixolydian'], drums: 'rock', lead: 'pluck' },
  jazz: { bpm: [96, 116], scales: ['dorian', 'major'], drums: 'brush', lead: 'bell', swing: 0.28, sevenths: true },
  synthwave: { bpm: [100, 116], scales: ['minor'], drums: 'four', lead: 'saw', pulse: true },
  'neo-soul': { bpm: [78, 92], scales: ['dorian', 'minor'], drums: 'laidback', lead: 'pluck', swing: 0.18, sevenths: true },
  folk: { bpm: [88, 104], scales: ['major'], drums: 'none', lead: 'pluck', swing: 0.08, arpeggio: true },
  ambient: { bpm: [62, 72], scales: ['lydian', 'major'], drums: 'none', lead: 'bell', sevenths: true, sparse: true },
  'lo-fi hip hop': { bpm: [72, 84], scales: ['minor', 'dorian'], drums: 'boombap', lead: 'pluck', swing: 0.3, sevenths: true },
};

const DRUMS = {
  soft: { kick: 'x.......x.......', snare: '....o.......o...', hat: '..o...o...o...o.' },
  rock: { kick: 'x.....x.x.......', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.o.' },
  brush: { kick: 'x.........o.....', snare: '....o.......o...', hat: 'x...x.o.x...x.o.' },
  four: { kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.' },
  laidback: { kick: 'x......x..o.....', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.oo' },
  boombap: { kick: 'x.........x..o..', snare: '....x.......x...', hat: 'x.o.x.o.x.o.x.o.' },
};

const PROGRESSIONS = [
  [0, 4, 5, 3],
  [0, 5, 3, 4],
  [1, 4, 0, 5],
  [0, 3, 5, 4],
  [5, 3, 0, 4],
  [0, 2, 3, 4],
];

const FORM = [
  { bars: 4, lead: false, drums: false, energy: 0.6 },
  { bars: 8, lead: 0.55, drums: true, energy: 0.72 },
  { bars: 8, lead: 1, drums: true, lift: true, energy: 1 },
  { bars: 4, lead: 0.3, drums: false, energy: 0.55 },
  { bars: 8, lead: 0.6, drums: true, energy: 0.8 },
  { bars: 8, lead: 1, drums: true, lift: true, energy: 1 },
  { bars: 4, lead: 0.4, drums: false, energy: 0.45 },
];

const WEIGHT = { kick: 1, snare: 0.85, hat: 0.25, bass: 0.6, lead: 0.7, pad: 0.4 };
export const PEAKS = 72;

function waveform(events, duration) {
  const bins = new Array(PEAKS).fill(0);
  for (const e of events) {
    const first = Math.floor((e.t / duration) * PEAKS);
    const last = e.voice === 'pad' ? Math.floor(((e.t + e.dur) / duration) * PEAKS) : first;
    for (let i = first; i <= Math.min(last, PEAKS - 1); i += 1) bins[i] += WEIGHT[e.voice] * e.vel;
  }
  const max = Math.max(...bins, 1);
  return bins.map((v) => Math.round((0.1 + 0.9 * (v / max) ** 1.8) * 100) / 100);
}

function write(seed, genre) {
  const random = rng(`${seed}|${genre}`);
  const style = STYLES[genre?.toLowerCase()] ?? pick(random, Object.values(STYLES));
  const bpm = Math.round(style.bpm[0] + random() * (style.bpm[1] - style.bpm[0]));
  const step = 60 / bpm / 4;
  const swing = style.swing ?? 0;
  const scale = SCALES[pick(random, style.scales)];
  const root = 48 + Math.floor(random() * 10);
  const verse = pick(random, PROGRESSIONS);
  const chorus = pick(random, PROGRESSIONS);
  const note = (degree, octave = 0) =>
    root + 12 * (octave + Math.floor(degree / scale.length)) + scale[((degree % 7) + 7) % 7];

  // A two-bar motif, reused so the tune is recognisable.
  const motif = [];
  for (let s = 0; s < 32; s += 2) {
    const chance = (s % 8 === 0 ? 0.75 : s % 4 === 0 ? 0.5 : 0.28) * (style.sparse ? 0.5 : 1);
    if (random() < chance) motif.push({ s, jump: Math.floor(random() * 6), len: pick(random, [2, 2, 4, 6]) });
  }

  const events = [];
  let energy = 1;
  const add = (bar, s, voice, vel, midi, steps = 1) => {
    const t = (bar * 16 + s + (s % 2 ? swing : 0)) * step;
    events.push({ t, dur: steps * step, voice, vel: vel * energy, midi });
  };

  let bar = 0;
  for (const section of FORM) {
    energy = section.energy;
    const progression = section.lift ? chorus : verse;
    for (let i = 0; i < section.bars; i += 1, bar += 1) {
      const degree = progression[i % progression.length];
      const chord = [0, 2, 4, ...(style.sevenths ? [6] : [])].map((n) => note(degree + n, 1));

      if (style.arpeggio) {
        [0, 1, 2, 1, 0, 2, 1, 2].forEach((n, k) => add(bar, k * 2, 'pad', 0.55, chord[n], 3));
      } else {
        chord.forEach((midi) => add(bar, 0, 'pad', 0.5, midi, 16));
      }

      if (style.pulse) {
        for (let s = 0; s < 16; s += 2) add(bar, s, 'bass', s % 4 ? 0.55 : 0.8, note(degree, -1), 1.6);
      } else {
        add(bar, 0, 'bass', 0.85, note(degree, -1), style.sparse ? 16 : 6);
        if (!style.sparse) add(bar, 10, 'bass', 0.6, note(degree + 4, -1), 4);
      }

      if (section.lead) {
        const offset = (i % 2) * 16;
        for (const m of motif) {
          if (m.s < offset || m.s >= offset + 16 || random() > section.lead) continue;
          add(bar, m.s - offset, 'lead', 0.6, note(degree + [0, 2, 4, 1, 6, 7][m.jump], 2), m.len);
        }
      }

      const kit = DRUMS[style.drums];
      if (kit && section.drums) {
        for (const [voice, pattern] of Object.entries(kit)) {
          [...pattern].forEach((c, s) => {
            if (c !== '.') add(bar, s, voice, c === 'x' ? 0.9 : 0.45);
          });
        }
      }
    }
  }

  events.sort((a, b) => a.t - b.t);
  const duration = bar * 16 * step + 1.5;
  return { bpm, lead: style.lead, events, duration, peaks: waveform(events, duration) };
}

const cache = new Map();

export function compose(seed, genre = '') {
  const key = `${seed}|${genre}`;
  if (!cache.has(key)) {
    if (cache.size > 600) cache.clear();
    cache.set(key, write(seed, genre));
  }
  return cache.get(key);
}
