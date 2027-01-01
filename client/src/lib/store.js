import { useSyncExternalStore } from 'react';

/** A tiny external store: enough for this app, no state library needed. */
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Selectors must return a stable reference or a primitive. */
export function useStore(store, selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}
