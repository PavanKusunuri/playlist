import { startTransition, useCallback, useEffect, useEffectEvent, useMemo, useState, ViewTransition } from 'react';
import {
  currentTrack, next, persist, player, position, previous, seek, toggle, toggleMute,
} from './audio/player.js';
import { ArtistSheet } from './components/ArtistSheet.jsx';
import { CommandPalette } from './components/CommandPalette.jsx';
import { Nav } from './components/Nav.jsx';
import { NowPlaying } from './components/NowPlaying.jsx';
import { PlayerDock } from './components/PlayerDock.jsx';
import { Shortcuts } from './components/Shortcuts.jsx';
import { Toasts } from './components/Toasts.jsx';
import { flushDeletes, library, loadLibrary } from './data/library.js';
import { cycleTheme, prefs, toggleLike } from './data/prefs.js';
import { undoLatest } from './data/toasts.js';
import { useStore } from './lib/store.js';
import { hueOf } from './lib/random.js';
import { cx } from './lib/format.js';
import { navigate, useRoute } from './lib/router.js';
import Album from './views/Album.jsx';
import Artist from './views/Artist.jsx';
import Artists from './views/Artists.jsx';
import Home, { releases } from './views/Home.jsx';
import Library from './views/Library.jsx';
import Liked from './views/Liked.jsx';
import Missing from './views/Missing.jsx';

const VIEWS = { home: Home, library: Library, artists: Artists, artist: Artist, album: Album, liked: Liked, missing: Missing };
const TITLES = { home: 'Home', library: 'Library', artists: 'Artists', liked: 'Liked' };

/** The room takes the colour of the record. */
function useRoomHue(route, artists, track) {
  const artist = artists.find((a) => a._id === route.artistId);
  const album = artist?.albums?.find((al) => al._id === route.albumId);
  const source = album?.title ?? artist?.name ?? track?.albumTitle ?? releases(artists)[0]?.album.title;

  useEffect(() => {
    if (source === undefined) return;
    const root = document.documentElement;
    const from = Number(root.style.getPropertyValue('--h')) || 265;
    // Turn the short way round the colour wheel.
    const delta = ((((hueOf(source) - from) % 360) + 540) % 360) - 180;
    root.style.setProperty('--h', String(from + delta));
  }, [source]);
}

function useTheme() {
  const theme = useStore(prefs, (s) => s.theme);
  useEffect(() => {
    const system = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      document.documentElement.dataset.theme = theme === 'system' ? (system.matches ? 'light' : 'dark') : theme;
    };
    apply();
    system.addEventListener('change', apply);
    return () => system.removeEventListener('change', apply);
  }, [theme]);
}

export default function App() {
  const route = useRoute();
  const status = useStore(library, (s) => s.status);
  const error = useStore(library, (s) => s.error);
  const artists = useStore(library, (s) => s.artists);
  const track = useStore(player, currentTrack);
  const isPlaying = useStore(player, (s) => s.isPlaying);
  const [expanded, setExpanded] = useState(false);
  const [palette, setPalette] = useState(false);
  const [help, setHelp] = useState(false);
  const [sheet, setSheet] = useState(null);

  useTheme();
  useRoomHue(route, artists, track);

  const expand = useCallback(() => startTransition(() => setExpanded(true)), []);
  const collapse = useCallback(() => startTransition(() => setExpanded(false)), []);
  const addArtist = useCallback(() => setSheet({ nonce: Date.now() }), []);
  const edit = useCallback((artistId) => setSheet({ artistId, nonce: Date.now() }), []);

  // Any navigation closes the overlays.
  useEffect(() => {
    setExpanded(false);
  }, [route.key]);

  useEffect(() => {
    loadLibrary();
    const leave = () => {
      flushDeletes();
      persist();
    };
    window.addEventListener('pagehide', leave);
    return () => window.removeEventListener('pagehide', leave);
  }, []);

  useEffect(() => {
    const page = TITLES[route.name] ?? artists.find((a) => a._id === route.artistId)?.name;
    document.title = isPlaying && track ? `▶ ${track.title} · ${track.artistName}` : `${page ? `${page} · ` : ''}Undertone`;
  }, [route, artists, track, isPlaying]);

  const onKey = useEffectEvent((event) => {
    const key = event.key.toLowerCase();
    const command = event.metaKey || event.ctrlKey;
    if (command && key === 'k') {
      event.preventDefault();
      setPalette((open) => !open);
      return;
    }
    const typing = event.target.closest?.('input:not([type="range"]), textarea, select, [contenteditable]');
    if (typing || palette || sheet || help) return;
    if (command) {
      if (key === 'z' && undoLatest()) event.preventDefault();
      return;
    }
    if (event.altKey) return;

    // Not `[tabindex]`: <main> has -1 so it can take focus, and is not a control.
    const onControl = event.target.closest?.('button, a, input, [tabindex="0"]');
    const onSlider = event.target.matches?.('input[type="range"]');

    if (key === ' ' && !onControl) toggle();
    else if ((key === 'arrowleft' || key === 'arrowright') && !onSlider && track) {
      const forward = key === 'arrowright';
      if (event.shiftKey) (forward ? next : previous)();
      else seek(position() + (forward ? 5 : -5));
    } else if (key === '/') setPalette(true);
    else if (key === '?') setHelp(true);
    else if (key === 'm') toggleMute();
    else if (key === 'l' && track) toggleLike(track);
    else if (key === 't') cycleTheme();
    else if (key === 'f' && track) (expanded ? collapse : expand)();
    else return;
    event.preventDefault();
  });

  useEffect(() => {
    const listener = (event) => onKey(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);

  const actions = useMemo(
    () => [
      ...(track ? [{ id: 'toggle', label: isPlaying ? 'Pause' : 'Play', icon: isPlaying ? 'pause' : 'play', run: toggle }] : []),
      { id: 'add', label: 'Add artist', icon: 'plus', run: addArtist },
      { id: 'library', label: 'Go to Library', icon: 'library', run: () => navigate('#/library') },
      { id: 'liked', label: 'Go to Liked', icon: 'heart', run: () => navigate('#/liked') },
      { id: 'theme', label: 'Change theme', icon: 'sun', run: cycleTheme },
    ],
    [track, isPlaying, addArtist],
  );

  const View = VIEWS[route.name];

  return (
    <div className={cx('app', track && 'has-dock')}>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main').focus(); }}>
        Skip to content
      </a>
      <div className="ambient" aria-hidden="true" />

      <Nav route={route} onSearch={() => setPalette(true)} onHelp={() => setHelp(true)} />

      <main id="main" tabIndex={-1}>
        {status === 'loading' && (
          <div className="skeleton" role="status" aria-label="Loading your library">
            <i /><i /><i /><i /><i />
          </div>
        )}
        {status === 'error' && (
          <div className="empty" role="alert">
            <h1>Couldn’t load your library</h1>
            <p>{error}</p>
            <button type="button" className="btn solid" onClick={loadLibrary}>Try again</button>
          </div>
        )}
        {status === 'ready' && (
          <ViewTransition key={route.key} enter="page-in" exit="page-out" default="none">
            <div className="page">
              <View artists={artists} route={route} onSearch={() => setPalette(true)} onAdd={addArtist} onEdit={edit} />
            </div>
          </ViewTransition>
        )}
      </main>

      <PlayerDock expanded={expanded} onExpand={expand} />
      <NowPlaying open={expanded} onClose={collapse} />
      <CommandPalette open={palette} onClose={() => setPalette(false)} artists={artists} actions={actions} />
      <ArtistSheet state={sheet} artists={artists} onClose={() => setSheet(null)} onRestore={setSheet} />
      <Shortcuts open={help} onClose={() => setHelp(false)} />
      <Toasts />
      <p className="sr-only" aria-live="polite">
        {isPlaying && track ? `Now playing ${track.title} by ${track.artistName}` : ''}
      </p>
    </div>
  );
}
