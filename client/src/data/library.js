import { createStore } from '../lib/store.js';
import { repository } from './repository.js';
import { toast } from './toasts.js';

export const library = createStore({ status: 'loading', artists: [], error: null });

const pendingDeletes = new Map();

const insertAt = (list, index, item) => [...list.slice(0, index), item, ...list.slice(index)];

export async function loadLibrary() {
  library.set({ status: 'loading', error: null });
  try {
    library.set({ status: 'ready', artists: await repository.list() });
  } catch (error) {
    library.set({ status: 'error', error: error.message });
  }
}

export async function createArtist(props) {
  const artist = await repository.create(props);
  library.set((s) => ({ artists: [artist, ...s.artists] }));
  return artist;
}

/** Shows the edit immediately and rolls it back if the write fails. */
export async function editArtist(id, props) {
  const previous = library.get().artists.find((a) => a._id === id);
  const swap = (artist) =>
    library.set((s) => ({ artists: s.artists.map((a) => (a._id === id ? artist : a)) }));
  swap({ ...previous, ...props, _id: id });
  try {
    const saved = await repository.edit(id, props);
    swap(saved);
    return saved;
  } catch (error) {
    swap(previous);
    throw error;
  }
}

/**
 * No "are you sure?" dialog: the artist leaves at once and the real delete
 * waits until the Undo toast is gone, so undo is lossless.
 */
export function removeArtist(id) {
  const { artists } = library.get();
  const index = artists.findIndex((a) => a._id === id);
  if (index < 0) return;
  const artist = artists[index];
  const restore = () => library.set((s) => ({ artists: insertAt(s.artists, index, artist) }));

  library.set({ artists: artists.filter((a) => a._id !== id) });

  const commit = async () => {
    if (!pendingDeletes.delete(id)) return;
    try {
      await repository.remove(id);
    } catch (error) {
      restore();
      toast({ message: `Couldn’t delete ${artist.name}. ${error.message}` });
    }
  };
  pendingDeletes.set(id, commit);

  toast({
    message: `${artist.name} removed`,
    actionLabel: 'Undo',
    duration: 7000,
    onAction: () => {
      if (pendingDeletes.delete(id)) restore();
    },
    onExpire: commit,
  });
}

export function flushDeletes() {
  pendingDeletes.forEach((commit) => commit());
}
