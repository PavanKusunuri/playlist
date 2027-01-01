import { describe, expect, it } from 'vitest';
import { compose, PEAKS } from '../src/audio/compose.js';
import { tracksFor } from '../src/audio/tracks.js';
import { moveInQueue, player, removeFromQueue, toggleShuffle } from '../src/audio/player.js';
import { parseRoute } from '../src/lib/router.js';
import { safeUrl } from '../src/lib/format.js';

describe('compose', () => {
  it('is deterministic and ordered', () => {
    const a = compose('x/y/1', 'Jazz');
    expect(compose('x/y/1', 'Jazz')).toBe(a);
    expect(a.events.every((e, i) => i === 0 || e.t >= a.events[i - 1].t)).toBe(true);
    expect(a.peaks).toHaveLength(PEAKS);
    expect(a.events.at(-1).t).toBeLessThan(a.duration);
  });

  it('handles unknown genres', () => {
    expect(compose('a', 'Polka').events.length).toBeGreaterThan(0);
  });
});

describe('tracks', () => {
  const artist = { _id: 'a', name: 'A', genre: 'Folk' };

  it('follows numberTracks, with unique titles', () => {
    const tracks = tracksFor(artist, { _id: 'b', title: 'B', numberTracks: 12 });
    expect(tracks).toHaveLength(12);
    expect(new Set(tracks.map((t) => t.title)).size).toBe(12);
  });

  it('survives silly values', () => {
    expect(tracksFor(artist, { _id: 'c', numberTracks: -4 })).toHaveLength(0);
    expect(tracksFor(artist, { _id: 'd', numberTracks: 1e9 })).toHaveLength(30);
  });
});

describe('queue', () => {
  const load = () => player.set({ queue: [1, 2, 3, 4].map((id) => ({ id })), index: 1, shuffle: false });
  const ids = () => player.get().queue.map((t) => t.id);
  const playing = () => player.get().queue[player.get().index].id;

  it('keeps the same song current while reordering', () => {
    load();
    moveInQueue(3, 0);
    expect(ids()).toEqual([4, 1, 2, 3]);
    expect(playing()).toBe(2);
  });

  it('never removes the current song', () => {
    load();
    removeFromQueue(1);
    removeFromQueue(0);
    expect(ids()).toEqual([2, 3, 4]);
    expect(playing()).toBe(2);
  });

  it('restores the order when shuffle is turned off', () => {
    load();
    toggleShuffle();
    expect(playing()).toBe(2);
    toggleShuffle();
    expect(ids()).toEqual([1, 2, 3, 4]);
    expect(playing()).toBe(2);
  });
});

describe('routing and links', () => {
  it('parses routes and rejects junk', () => {
    expect(parseRoute('').name).toBe('home');
    expect(parseRoute('#/album/a/b')).toMatchObject({ name: 'album', artistId: 'a', albumId: 'b' });
    expect(parseRoute('#/artist').name).toBe('missing');
    expect(parseRoute('#/%E0%A4%A').name).toBe('missing');
  });

  it('only links to web addresses', () => {
    expect(safeUrl('https://a.example')).toBe('https://a.example');
    expect(safeUrl('javascript:alert(1)')).toBeNull();
  });
});
