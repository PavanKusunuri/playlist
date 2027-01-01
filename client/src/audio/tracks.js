import { pick, rng } from '../lib/random.js';
import { compose } from './compose.js';

// The schema stores only `numberTracks`, so titles are generated and stable.
const FIRST = ['Slow', 'Paper', 'Amber', 'Quiet', 'Electric', 'Velvet', 'Northern', 'Borrowed', 'Silver', 'Late',
  'Open', 'Hollow', 'Golden', 'Distant', 'Soft', 'Winter', 'Copper', 'Blue', 'Second', 'Wild'];
const SECOND = ['Harbour', 'Satellite', 'Letters', 'Orchard', 'Signal', 'Rooms', 'Weather', 'Lantern', 'Motel',
  'Tide', 'Avenue', 'Garden', 'Static', 'Kitchen', 'Horizon', 'Postcard', 'Engine', 'Meadow', 'Window', 'Hours'];
const SHAPES = [
  (a, b) => `${a} ${b}`,
  (a, b) => `${a} ${b}`,
  (a, b) => `${a} ${b}`,
  (a, b) => `${b} in the ${a} Light`,
  (a, b) => `The ${b}`,
  (a, b) => `${b}, ${a} and Still`,
];

const MAX_TRACKS = 30;
const cache = new WeakMap();

export function tracksFor(artist, album) {
  if (!cache.has(album)) {
    const random = rng(`titles:${artist.name}/${album.title}`);
    const used = new Set();
    const count = Math.min(Math.max(Math.floor(album.numberTracks) || 0, 0), MAX_TRACKS);
    const tracks = Array.from({ length: count }, (_, i) => {
      let title;
      do title = pick(random, SHAPES)(pick(random, FIRST), pick(random, SECOND));
      while (used.has(title));
      used.add(title);
      const seed = `${artist.name}/${album.title}/${i + 1}`;
      return {
        id: `${album._id}:${i + 1}`,
        number: i + 1,
        title,
        seed,
        genre: artist.genre ?? '',
        duration: compose(seed, artist.genre).duration,
        artistId: artist._id,
        artistName: artist.name,
        albumId: album._id,
        albumTitle: album.title ?? 'Untitled',
        image: album.image ?? '',
      };
    });
    cache.set(album, tracks);
  }
  return cache.get(album);
}

export const allTracks = (artists) =>
  artists.flatMap((artist) => (artist.albums ?? []).flatMap((album) => tracksFor(artist, album)));

export function shuffled(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
