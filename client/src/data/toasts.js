import { createStore } from '../lib/store.js';

export const toasts = createStore({ items: [] });
let next = 0;

export function toast(options) {
  next += 1;
  const items = [...toasts.get().items, { duration: 4000, ...options, id: next }];
  // Anything pushed off the stack still gets to finish its work.
  while (items.length > 3) items.shift().onExpire?.();
  toasts.set({ items });
}

export function closeToast(id, { undo = false } = {}) {
  const item = toasts.get().items.find((t) => t.id === id);
  if (!item) return;
  toasts.set((s) => ({ items: s.items.filter((t) => t.id !== id) }));
  if (undo) item.onAction?.();
  else item.onExpire?.();
}

export function undoLatest() {
  const item = [...toasts.get().items].reverse().find((t) => t.onAction);
  if (item) closeToast(item.id, { undo: true });
  return Boolean(item);
}
