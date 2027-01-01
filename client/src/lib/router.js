import { addTransitionType, startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react';

export function parseRoute(hash) {
  let parts;
  try {
    parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  } catch {
    return { name: 'missing', key: 'missing' };
  }
  const [name, a, b] = parts;
  if (!name) return { name: 'home', key: 'home' };
  if (['library', 'artists', 'liked'].includes(name) && !a) return { name, key: name };
  if (name === 'artist' && a) return { name, artistId: a, key: `artist/${a}` };
  if (name === 'album' && a && b) return { name, artistId: a, albumId: b, key: `album/${a}/${b}` };
  return { name: 'missing', key: 'missing' };
}

export const artistPath = (artistId) => `#/artist/${encodeURIComponent(artistId)}`;
export const albumPath = (artistId, albumId) =>
  `#/album/${encodeURIComponent(artistId)}/${encodeURIComponent(albumId)}`;

const listeners = new Set();

export function navigate(to, { replace = false } = {}) {
  if (to === (location.hash || '#/')) return;
  const depth = history.state?.depth ?? 0;
  history[replace ? 'replaceState' : 'pushState']({ depth: replace ? depth : depth + 1 }, '', to);
  listeners.forEach((listener) => listener());
}

export function goBack(fallback = '#/') {
  if (history.state?.depth > 0) history.back();
  else navigate(fallback);
}

/**
 * Hash routing whose updates are Transitions, so <ViewTransition> can animate
 * between screens. Scroll position is restored when you go back.
 */
export function useRoute() {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  const scroll = useRef(new Map());
  const pendingScroll = useRef(0);
  const current = useRef(route.key);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    let depth = history.state?.depth ?? 0;

    const update = () => {
      const nextDepth = history.state?.depth ?? 0;
      const direction = nextDepth < depth ? 'back' : 'forward';
      depth = nextDepth;
      const next = parseRoute(location.hash);
      scroll.current.set(current.current, window.scrollY);
      current.current = next.key;
      pendingScroll.current = direction === 'back' ? (scroll.current.get(next.key) ?? 0) : 0;
      startTransition(() => {
        addTransitionType(direction);
        setRoute(next);
      });
    };
    // React renders popstate updates synchronously (no animation); step out of the event.
    const onPop = () => setTimeout(update, 0);

    listeners.add(update);
    window.addEventListener('popstate', onPop);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: pendingScroll.current, behavior: 'instant' });
  }, [route.key]);

  return route;
}
