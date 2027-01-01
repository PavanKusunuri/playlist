import { useEffect, useState } from 'react';
import { createStore, useStore } from '../lib/store.js';
import { storage } from '../lib/storage.js';
import { addRecent } from '../data/prefs.js';
import { compose } from './compose.js';
import { createEngine } from './engine.js';
import { shuffled } from './tracks.js';

const KEY = 'undertone.player.v1';
const saved = storage.get(KEY) ?? {};

export const player = createStore({
  queue: saved.queue ?? [],
  index: saved.queue?.length ? (saved.index ?? 0) : -1,
  isPlaying: false,
  volume: saved.volume ?? 0.8,
  muted: false,
  shuffle: saved.shuffle ?? false,
  repeat: saved.repeat ?? 'off',
  seeks: 0,
});

let offset = saved.offset ?? 0; // position while paused
let unshuffled = null;

export const currentTrack = (s = player.get()) => s.queue[s.index] ?? null;

const engine = createEngine({
  onEnded() {
    if (player.get().repeat === 'one') start(0);
    else next();
  },
});
engine.setVolume(player.get().volume);
export const getAnalyser = () => engine.analyser();

export const position = () => (player.get().isPlaying ? engine.position() : offset);

export function persist() {
  const { queue, index, volume, shuffle, repeat } = player.get();
  storage.set(KEY, { queue, index, volume, shuffle, repeat, offset: position() });
}

function start(at = 0) {
  const track = currentTrack();
  if (!track) return;
  engine.play(compose(track.seed, track.genre), at);
  offset = at;
  player.set((s) => ({ isPlaying: true, seeks: s.seeks + 1 }));
  addRecent(track);
  persist();
}

function halt(at) {
  engine.stop();
  offset = at;
  player.set((s) => ({ isPlaying: false, seeks: s.seeks + 1 }));
  persist();
}

/** Move to a queue slot, keeping the paused/playing state unless told to play. */
export function jumpTo(index, { play = true } = {}) {
  if (!player.get().queue[index]) return;
  player.set({ index });
  if (play) start(0);
  else halt(0);
}

export function playTracks(tracks, startIndex = 0, { shuffle = false } = {}) {
  if (!tracks.length) return;
  const useShuffle = shuffle || player.get().shuffle;
  let queue = tracks;
  let index = startIndex;
  unshuffled = null;
  if (useShuffle) {
    const first = shuffle ? null : tracks[startIndex];
    const rest = shuffled(tracks.filter((t) => t !== first));
    queue = first ? [first, ...rest] : rest;
    index = 0;
    unshuffled = tracks;
  }
  player.set({ queue, index, shuffle: useShuffle });
  start(0);
}

export function toggle() {
  const { isPlaying } = player.get();
  if (!currentTrack()) return;
  if (isPlaying) halt(engine.position());
  else start(offset);
}

export function next() {
  const { queue, index, repeat, isPlaying } = player.get();
  if (index + 1 < queue.length) jumpTo(index + 1, { play: isPlaying });
  else if (repeat === 'all' && queue.length) jumpTo(0, { play: isPlaying });
  else halt(0);
}

export function previous() {
  const { index, isPlaying } = player.get();
  if (position() > 3 || index <= 0) seek(0);
  else jumpTo(index - 1, { play: isPlaying });
}

export function seek(seconds) {
  const track = currentTrack();
  if (!track) return;
  const at = Math.min(Math.max(seconds, 0), Math.max(track.duration - 0.2, 0));
  if (player.get().isPlaying) start(at);
  else halt(at);
}

export function setVolume(volume) {
  const value = Math.min(Math.max(volume, 0), 1);
  engine.setVolume(value);
  player.set({ volume: value, muted: false });
  persist();
}

export function toggleMute() {
  const { muted, volume } = player.get();
  engine.setVolume(muted ? volume : 0);
  player.set({ muted: !muted });
}

export function toggleShuffle() {
  const { shuffle, queue, index } = player.get();
  const playing = queue[index];
  if (!shuffle) {
    unshuffled = queue;
    player.set({ shuffle: true, queue: [...queue.slice(0, index + 1), ...shuffled(queue.slice(index + 1))] });
  } else {
    const restored = unshuffled ? unshuffled.filter((t) => queue.includes(t)) : queue;
    const order = [...restored, ...queue.filter((t) => !restored.includes(t))];
    unshuffled = null;
    player.set({ shuffle: false, queue: order, index: playing ? order.indexOf(playing) : index });
  }
  persist();
}

export function cycleRepeat() {
  const order = ['off', 'all', 'one'];
  player.set((s) => ({ repeat: order[(order.indexOf(s.repeat) + 1) % 3] }));
  persist();
}

export function playNext(track) {
  const { queue, index } = player.get();
  if (index < 0) return playTracks([track]);
  const copy = { ...track };
  player.set({ queue: [...queue.slice(0, index + 1), copy, ...queue.slice(index + 1)] });
  persist();
}

export function removeFromQueue(at) {
  const { queue, index } = player.get();
  if (at === index) return;
  player.set({ queue: queue.filter((_, i) => i !== at), index: at < index ? index - 1 : index });
  persist();
}

export function moveInQueue(from, to) {
  const { queue, index } = player.get();
  if (to < 0 || to >= queue.length || from === to) return;
  const playing = queue[index];
  const order = [...queue];
  const [moved] = order.splice(from, 1);
  order.splice(to, 0, moved);
  player.set({ queue: order, index: order.indexOf(playing) });
  persist();
}

/** The playhead, refreshed about 15 times a second while playing. */
export function usePosition() {
  const isPlaying = useStore(player, (s) => s.isPlaying);
  const seeks = useStore(player, (s) => s.seeks);
  const id = useStore(player, (s) => currentTrack(s)?.id);
  const [value, setValue] = useState(position);

  useEffect(() => {
    setValue(position());
    if (!isPlaying) return undefined;
    let frame;
    let last = 0;
    const loop = (now) => {
      if (now - last > 66) {
        last = now;
        setValue(position());
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, seeks, id]);

  return value;
}
