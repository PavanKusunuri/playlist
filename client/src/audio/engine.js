// A small Web Audio synth with a look-ahead scheduler.

const frequency = (midi) => 440 * 2 ** ((midi - 69) / 12);

export function createEngine({ onEnded }) {
  let ctx;
  let master;
  let analyser;
  let reverb;
  let noise;
  let session;
  let timer;
  let song;
  let startAt = 0;
  let cursor = 0;
  let volume = 0.8;

  function setup() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = volume ** 2;
      const limiter = ctx.createDynamicsCompressor();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.82;
      master.connect(limiter).connect(analyser).connect(ctx.destination);

      const length = Math.floor(ctx.sampleRate * 2.2);
      const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
      for (let channel = 0; channel < 2; channel += 1) {
        const data = impulse.getChannelData(channel);
        for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
      }
      reverb = ctx.createConvolver();
      reverb.buffer = impulse;
      const wet = ctx.createGain();
      wet.gain.value = 0.35;
      reverb.connect(wet).connect(master);

      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function envelope(at, peak, attack, hold, release, { wet = false } = {}) {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + attack);
    gain.gain.setValueAtTime(peak, at + attack + hold);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + release);
    gain.connect(session);
    if (wet) gain.connect(session.send);
    return gain;
  }

  function oscillator(type, pitch, at, stop, target, detune = 0) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(pitch, at);
    osc.detune.value = detune;
    osc.connect(target);
    osc.start(at);
    osc.stop(stop);
    return osc;
  }

  function filter(type, cutoff, target) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = cutoff;
    node.connect(target);
    return node;
  }

  function hit(at, cutoff, type, peak, decay) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.connect(filter(type, cutoff, envelope(at, peak, 0.002, 0, decay)));
    source.start(at, Math.random() * 0.5);
    source.stop(at + decay + 0.05);
  }

  function play1({ voice, midi, vel }, at, dur) {
    if (voice === 'kick') {
      const osc = oscillator('sine', 140, at, at + 0.35, envelope(at, vel * 0.7, 0.003, 0.02, 0.28));
      osc.frequency.exponentialRampToValueAtTime(45, at + 0.16);
    } else if (voice === 'snare') {
      hit(at, 1800, 'bandpass', vel * 0.35, 0.18);
    } else if (voice === 'hat') {
      hit(at, 7500, 'highpass', vel * 0.14, 0.05);
    } else if (voice === 'bass') {
      const env = envelope(at, vel * 0.26, 0.012, Math.max(0, dur - 0.1), 0.12);
      oscillator('triangle', frequency(midi), at, at + dur + 0.2, filter('lowpass', 420, env));
    } else if (voice === 'pad') {
      const attack = Math.min(0.3, dur / 3);
      const env = envelope(at, vel * 0.07, attack, Math.max(0, dur - attack), 0.5, { wet: true });
      const low = filter('lowpass', 1100, env);
      oscillator('sawtooth', frequency(midi), at, at + dur + 0.6, low, -8);
      oscillator('triangle', frequency(midi), at, at + dur + 0.6, low, 8);
    } else if (voice === 'lead') {
      const bell = song.lead === 'bell';
      const env = envelope(at, vel * (song.lead === 'saw' ? 0.07 : 0.15), 0.008, 0, bell ? 1.2 : dur + 0.25, {
        wet: true,
      });
      const type = bell ? 'sine' : song.lead === 'saw' ? 'sawtooth' : 'triangle';
      const target = song.lead === 'saw' ? filter('lowpass', 2400, env) : env;
      oscillator(type, frequency(midi), at, at + dur + 1.3, target);
      if (bell) oscillator('sine', frequency(midi) * 2.01, at, at + dur + 1.3, filter('lowpass', 3000, env));
    }
  }

  function tick() {
    // Timers are throttled in background tabs, so look further ahead there.
    const horizon = ctx.currentTime + (document.hidden ? 1.8 : 0.15);
    while (cursor < song.events.length && startAt + song.events[cursor].t < horizon) {
      const event = song.events[cursor];
      cursor += 1;
      play1(event, Math.max(ctx.currentTime, startAt + event.t), event.dur);
    }
    if (ctx.currentTime - startAt >= song.duration) {
      stop();
      onEnded();
    }
  }

  function stop() {
    clearInterval(timer);
    if (!session) return;
    // Notes already scheduled die with their session bus.
    const old = session;
    session = null;
    const now = ctx.currentTime;
    old.gain.setValueAtTime(old.gain.value, now);
    old.gain.linearRampToValueAtTime(0, now + 0.04);
    old.send.gain.setValueAtTime(old.send.gain.value, now);
    old.send.gain.linearRampToValueAtTime(0, now + 0.04);
    setTimeout(() => {
      old.disconnect();
      old.send.disconnect();
    }, 120);
  }

  return {
    play(next, offset = 0) {
      setup();
      stop();
      song = next;
      session = ctx.createGain();
      session.connect(master);
      session.send = ctx.createGain();
      session.send.connect(reverb);
      startAt = ctx.currentTime + 0.04 - offset;
      cursor = song.events.findIndex((e) => e.t >= offset);
      if (cursor < 0) cursor = song.events.length;
      // Re-strike long notes that were already sounding at the seek point.
      for (const e of song.events.slice(0, cursor)) {
        if (e.voice === 'pad' && e.t + e.dur > offset + 0.2) play1(e, ctx.currentTime + 0.04, e.t + e.dur - offset);
      }
      timer = setInterval(tick, 25);
      tick();
    },
    stop,
    position: () => (ctx && song ? Math.min(Math.max(ctx.currentTime - startAt, 0), song.duration) : 0),
    setVolume(value) {
      volume = value;
      if (master) master.gain.setTargetAtTime(value ** 2, ctx.currentTime, 0.02);
    },
    analyser: () => analyser ?? null,
  };
}
