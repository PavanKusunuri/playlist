import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createHttpRepository, createLocalRepository, repository } from '../src/data/repository.js';
import { editArtist, library, loadLibrary, removeArtist } from '../src/data/library.js';
import { closeToast, toasts, undoLatest } from '../src/data/toasts.js';
import { toArtist, toForm, validate } from '../src/data/artistForm.js';

const memory = () => {
  const map = new Map();
  return { get: (k) => map.get(k) ?? null, set: (k, v) => map.set(k, v) };
};

describe('local repository', () => {
  it('creates, finds, edits and removes', async () => {
    const repo = createLocalRepository(memory());
    const made = await repo.create({ name: 'A', albums: [{ title: 'One' }] });
    expect(made._id).toBeTruthy();
    expect(made.albums[0]._id).toBeTruthy();
    await repo.edit(made._id, { ...made, name: 'B' });
    expect((await repo.find(made._id)).name).toBe('B');
    await repo.remove(made._id);
    expect(await repo.find(made._id)).toBeNull();
  });
});

describe('http repository', () => {
  it('surfaces the server’s error message', async () => {
    const request = vi.fn(async () => ({ ok: false, status: 400, json: async () => ({ error: 'Name is required' }) }));
    await expect(createHttpRepository('/api', request).create({})).rejects.toThrow('Name is required');
    expect(request).toHaveBeenCalledWith('/api/artists', expect.objectContaining({ method: 'POST' }));
  });
});

describe('optimistic delete', () => {
  beforeEach(async () => {
    toasts.set({ items: [] });
    await loadLibrary();
    vi.restoreAllMocks();
  });

  const names = () => library.get().artists.map((a) => a.name);

  it('undo restores the artist in place and never calls remove', () => {
    const remove = vi.spyOn(repository, 'remove');
    const before = names();
    removeArtist(library.get().artists[2]._id);
    expect(names()).toHaveLength(before.length - 1);
    expect(undoLatest()).toBe(true);
    expect(names()).toEqual(before);
    expect(remove).not.toHaveBeenCalled();
  });

  it('commits only once the toast expires', () => {
    const remove = vi.spyOn(repository, 'remove').mockResolvedValue();
    const { _id } = library.get().artists[0];
    removeArtist(_id);
    expect(remove).not.toHaveBeenCalled();
    closeToast(toasts.get().items[0].id);
    expect(remove).toHaveBeenCalledWith(_id);
  });

  it('puts the artist back if the delete fails', async () => {
    vi.spyOn(repository, 'remove').mockRejectedValue(new Error('offline'));
    const before = names();
    removeArtist(library.get().artists[0]._id);
    closeToast(toasts.get().items[0].id);
    await vi.waitFor(() => expect(names()).toEqual(before));
    expect(toasts.get().items.at(-1).message).toContain('offline');
  });

  it('rolls an edit back if the write fails', async () => {
    vi.spyOn(repository, 'edit').mockRejectedValue(new Error('offline'));
    const artist = library.get().artists[0];
    await expect(editArtist(artist._id, { ...artist, name: 'Nope' })).rejects.toThrow('offline');
    expect(names()[0]).toBe(artist.name);
  });
});

describe('artist form', () => {
  it('rejects a missing name, negative numbers and script links', () => {
    const errors = validate({ ...toForm(null), age: '-1', website: 'javascript:alert(1)' });
    expect(Object.keys(errors).sort()).toEqual(['age', 'name', 'website']);
  });

  it('round-trips an artist into schema types', () => {
    const artist = { name: 'A', age: 30, retired: true, albums: [{ _id: 'x', title: 'T', date: '2020-01-02T00:00:00.000Z', numberTracks: 3 }] };
    const out = toArtist(toForm(artist));
    expect(out.age).toBe(30);
    expect(out.retired).toBe(true);
    expect(out.albums[0]).toMatchObject({ _id: 'x', title: 'T', date: '2020-01-02', numberTracks: 3 });
  });
});
