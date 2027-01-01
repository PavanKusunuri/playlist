import { createStore } from '../lib/store.js';
import { storage } from '../lib/storage.js';

const KEY = 'undertone.prefs.v1';
const saved = storage.get(KEY) ?? {};

export const prefs = createStore({
  theme: saved.theme ?? 'system',
  likes: saved.likes ?? {},
  recent: saved.recent ?? [],
});

prefs.subscribe(() => storage.set(KEY, prefs.get()));

export function toggleLike(track) {
  prefs.set((s) => {
    const likes = { ...s.likes };
    if (likes[track.id]) delete likes[track.id];
    else likes[track.id] = { ...track, likedAt: Date.now() };
    return { likes };
  });
}

export function addRecent({ artistId, albumId }) {
  prefs.set((s) => ({
    recent: [{ artistId, albumId }, ...s.recent.filter((r) => r.albumId !== albumId)].slice(0, 6),
  }));
}

export function cycleTheme() {
  const order = ['system', 'light', 'dark'];
  prefs.set((s) => ({ theme: order[(order.indexOf(s.theme) + 1) % order.length] }));
}
