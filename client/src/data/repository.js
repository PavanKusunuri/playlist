import { storage } from '../lib/storage.js';
import { uid } from '../lib/random.js';
import { seedArtists } from './seed.js';

const KEY = 'undertone.library.v1';

const withIds = (artist) => ({
  ...artist,
  _id: artist._id ?? uid(),
  albums: (artist.albums ?? []).map((album) => ({ ...album, _id: album._id ?? uid() })),
});

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// Stable ids for the demo records, so shared links and likes survive a reset.
const seeded = () =>
  seedArtists.map((artist) => ({
    ...artist,
    _id: slug(artist.name),
    albums: artist.albums.map((album) => ({ ...album, _id: slug(album.title) })),
  }));

/**
 * Both repositories expose the same five operations as database/queries:
 * list, find, create, edit, remove.
 */
export function createLocalRepository(store = storage) {
  const read = () => store.get(KEY) ?? seeded();
  const write = (artists) => store.set(KEY, artists);

  return {
    kind: 'local',
    async list() {
      return read();
    },
    async find(id) {
      return read().find((a) => a._id === id) ?? null;
    },
    async create(props) {
      const artist = withIds(props);
      write([artist, ...read()]);
      return artist;
    },
    async edit(id, props) {
      const artists = read();
      if (!artists.some((a) => a._id === id)) throw new Error('That artist no longer exists.');
      const artist = withIds({ ...props, _id: id });
      write(artists.map((a) => (a._id === id ? artist : a)));
      return artist;
    },
    async remove(id) {
      write(read().filter((a) => a._id !== id));
    },
  };
}

export function createHttpRepository(base = '/api', request = (...args) => fetch(...args)) {
  async function send(path, options = {}) {
    const response = await request(`${base}${path}`, {
      ...options,
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.error ?? `The server answered ${response.status}.`);
    return body;
  }
  const path = (id) => `/artists/${encodeURIComponent(id)}`;

  return {
    kind: 'api',
    list: () => send('/artists'),
    find: (id) => send(path(id)),
    create: (props) => send('/artists', { method: 'POST', body: JSON.stringify(props) }),
    edit: (id, props) => send(path(id), { method: 'PUT', body: JSON.stringify(props) }),
    remove: (id) => send(path(id), { method: 'DELETE', keepalive: true }),
  };
}

export const repository =
  import.meta.env?.VITE_DATA_SOURCE === 'api' ? createHttpRepository() : createLocalRepository();
