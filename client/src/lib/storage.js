/** localStorage that never throws (private mode, sandboxed frames, tests). */
export const storage = {
  get(key) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      globalThis.localStorage?.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or blocked storage: the session still works, it just won't persist */
    }
  },
};
