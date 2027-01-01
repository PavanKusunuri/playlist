import { useEffect, useRef, useState } from 'react';
import { closeToast, toasts } from '../data/toasts.js';
import { useStore } from '../lib/store.js';

function Toast({ item }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(item.duration);

  // The countdown stops while you hover or focus it, so Undo never slips away.
  useEffect(() => {
    if (paused) return undefined;
    const since = Date.now();
    const timer = setTimeout(() => closeToast(item.id), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - since;
    };
  }, [paused, item.id]);

  return (
    <div
      className={paused ? 'toast is-paused' : 'toast'}
      style={{ '--duration': `${item.duration}ms` }}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span>{item.message}</span>
      {item.onAction && (
        <button type="button" onClick={() => closeToast(item.id, { undo: true })}>
          {item.actionLabel}
        </button>
      )}
      {item.onAction && <i aria-hidden="true" />}
    </div>
  );
}

export function Toasts() {
  const items = useStore(toasts, (s) => s.items);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {items.map((item) => (
        <Toast key={item.id} item={item} />
      ))}
    </div>
  );
}
