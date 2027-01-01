import { useEffect, useId, useMemo, useState } from 'react';
import { Cover, Portrait } from '../art/Cover.jsx';
import { playTracks } from '../audio/player.js';
import { allTracks, shuffled, tracksFor } from '../audio/tracks.js';
import { parseQuery, search } from '../search/intent.js';
import { albumPath, artistPath, navigate } from '../lib/router.js';
import { cx, formatCompact, yearOf } from '../lib/format.js';
import { Dialog } from './Dialog.jsx';
import { Icon } from './Icon.jsx';

const EXAMPLES = ['retired jazz', 'over 1m copies', 'after 2024', '1990s', 'active synthwave'];

function Results({ artists, actions, onClose }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();

  const parsed = useMemo(() => parseQuery(query, artists.map((a) => a.genre)), [query, artists]);
  const idle = !parsed.text && !parsed.filters.length;

  const groups = useMemo(() => {
    const commands = [
      ...actions,
      {
        id: 'shuffle-all',
        label: 'Shuffle everything',
        icon: 'shuffle',
        run: () => playTracks(shuffled(allTracks(artists))),
      },
    ].filter((a) => !parsed.filters.length && a.label.toLowerCase().includes(parsed.text));
    const found = idle ? { artists: [], albums: [], tracks: [] } : search(artists, parsed, tracksFor);

    const playable = parsed.filters.length ? found.albums.flatMap(({ artist, album }) => tracksFor(artist, album)) : [];
    const play = playable.length
      ? [{ id: 'play-matches', label: `Play all ${found.albums.length} matching records`, icon: 'play', run: () => playTracks(playable) }]
      : [];

    return [
      ['Actions', [...play, ...commands].map((a) => ({ ...a, art: <Icon name={a.icon} size={18} /> }))],
      ['Artists', found.artists.slice(0, 4).map((a) => ({
        id: `artist-${a._id}`,
        label: a.name,
        hint: `${a.genre ?? ''}${a.retired ? ' · Retired' : ''}`,
        art: <Portrait name={a.name} image={a.image} />,
        run: () => navigate(artistPath(a._id)),
      }))],
      ['Records', found.albums.slice(0, 6).map(({ artist, album }) => ({
        id: `album-${album._id}`,
        label: album.title,
        hint: `${artist.name} · ${yearOf(album) ?? '—'} · ${formatCompact(album.copiesSold)} sold`,
        art: <Cover seed={album.title} image={album.image} />,
        run: () => navigate(albumPath(artist._id, album._id)),
      }))],
      ['Tracks', found.tracks.slice(0, 6).map((t) => ({
        id: `track-${t.id}`,
        label: t.title,
        hint: `${t.artistName} · ${t.albumTitle}`,
        art: <Cover seed={t.albumTitle} image={t.image} />,
        run: () => playTracks([t]),
      }))],
    ].filter(([, items]) => items.length);
  }, [actions, artists, parsed, idle]);

  const items = groups.flatMap(([, list]) => list);
  const selected = items[Math.min(active, items.length - 1)];

  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    document.getElementById(`${listId}-${selected?.id}`)?.scrollIntoView({ block: 'nearest' });
  }, [listId, selected?.id]);

  const run = (item) => {
    onClose();
    item.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((a) => (items.length ? (Math.min(a, items.length - 1) + step + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && selected) {
      e.preventDefault();
      run(selected);
    }
  };

  return (
    <div className="palette-body">
      <div className="palette-input">
        <Icon name="search" />
        <input
          data-autofocus
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={selected ? `${listId}-${selected.id}` : undefined}
          aria-label="Search or run a command"
          autoComplete="off"
          spellCheck="false"
          placeholder="Search, or describe what you want…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="kbd" onClick={onClose}>esc</button>
      </div>

      <div className="palette-chips" aria-live="polite">
        {parsed.filters.length ? (
          <>
            <span>Understood as</span>
            {parsed.filters.map((f) => (
              <b key={f.label}>{f.label}</b>
            ))}
            {parsed.text && <b className="is-text">“{parsed.text}”</b>}
          </>
        ) : (
          <>
            <span>Try</span>
            {EXAMPLES.map((example) => (
              <button type="button" key={example} onClick={() => setQuery(example)}>{example}</button>
            ))}
          </>
        )}
      </div>

      <div className="palette-list" id={listId} role="listbox" aria-label="Results">
        {groups.map(([title, list]) => (
          <div role="group" aria-label={title} key={title}>
            <h3 aria-hidden="true">{title}</h3>
            {list.map((item) => (
              <div
                key={item.id}
                id={`${listId}-${item.id}`}
                role="option"
                aria-selected={item === selected}
                className={cx('result', item === selected && 'is-selected')}
                onPointerMove={() => setActive(items.indexOf(item))}
                onClick={() => run(item)}
              >
                <span className="result-art">{item.art}</span>
                <span>
                  {item.label}
                  {item.hint && <small>{item.hint}</small>}
                </span>
                <Icon name="arrow" size={16} />
              </div>
            ))}
          </div>
        ))}
        {!items.length && <p className="palette-empty">Nothing matches “{query}”. Try a genre, a year or a title.</p>}
      </div>
    </div>
  );
}

export function CommandPalette({ open, onClose, artists, actions }) {
  return (
    <Dialog open={open} onClose={onClose} label="Search and commands" className="palette">
      <Results artists={artists} actions={actions} onClose={onClose} />
    </Dialog>
  );
}
