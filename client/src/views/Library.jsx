import { startTransition, useMemo, useState, ViewTransition } from 'react';
import { AlbumCard } from '../components/AlbumCard.jsx';
import { IconButton } from '../components/controls.jsx';
import { Link } from '../components/Link.jsx';
import { createStore, useStore } from '../lib/store.js';
import { albumPath, artistPath } from '../lib/router.js';
import { cx, formatCompact, formatMoney, plural, yearOf } from '../lib/format.js';
import { releases } from './Home.jsx';

// Kept outside the component so filters survive a round trip to a record.
const filters = createStore({ genre: 'All', sort: 'newest', view: 'grid' });

const SORTS = {
  newest: ['Newest', (a, b) => new Date(b.album.date || 0) - new Date(a.album.date || 0)],
  title: ['A–Z', (a, b) => a.album.title.localeCompare(b.album.title)],
  sales: ['Best-selling', (a, b) => (b.album.copiesSold || 0) - (a.album.copiesSold || 0)],
};

export default function Library({ artists }) {
  const stored = useStore(filters, (s) => s);
  const [shown, setShown] = useState(stored);
  // Updating local state in a Transition lets the cards glide to their new places.
  const update = (patch) => {
    filters.set(patch);
    startTransition(() => setShown(filters.get()));
  };

  const genres = ['All', ...[...new Set(artists.map((a) => a.genre).filter(Boolean))].sort()];
  const genre = genres.includes(shown.genre) ? shown.genre : 'All';
  const list = useMemo(
    () => releases(artists).filter(({ artist }) => genre === 'All' || artist.genre === genre).sort(SORTS[shown.sort][1]),
    [artists, genre, shown.sort],
  );

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow" aria-live="polite">{plural(list.length, 'record')}</p>
          <h1>Library</h1>
        </div>
      </header>

      <div className="toolbar">
        <div className="chips" role="group" aria-label="Filter by genre">
          {genres.map((g) => (
            <button type="button" key={g} className={cx('chip', g === genre && 'is-active')} aria-pressed={g === genre} onClick={() => update({ genre: g })}>
              {g}
            </button>
          ))}
        </div>
        <div className="toolbar-end">
          <div className="segmented" role="group" aria-label="Sort">
            {Object.entries(SORTS).map(([id, [label]]) => (
              <button type="button" key={id} aria-pressed={shown.sort === id} onClick={() => update({ sort: id })}>
                {label}
              </button>
            ))}
          </div>
          <IconButton
            icon={shown.view === 'grid' ? 'list' : 'grid'}
            label={shown.view === 'grid' ? 'Show as list' : 'Show as grid'}
            onClick={() => update({ view: shown.view === 'grid' ? 'list' : 'grid' })}
          />
        </div>
      </div>

      <h2 className="sr-only">Records</h2>
      {shown.view === 'grid' ? (
        <div className="album-grid">
          {list.map(({ artist, album }) => (
            <ViewTransition key={album._id}>
              <div>
                <AlbumCard artist={artist} album={album} place="library" />
              </div>
            </ViewTransition>
          ))}
        </div>
      ) : (
        <div className="table-scroll">
          <table className="records">
            <thead>
              <tr>
                <th scope="col">Record</th>
                <th scope="col">Artist</th>
                <th scope="col">Year</th>
                <th scope="col">Tracks</th>
                <th scope="col">Copies sold</th>
                <th scope="col">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {list.map(({ artist, album }) => (
                <tr key={album._id}>
                  <th scope="row">
                    <Link to={albumPath(artist._id, album._id)}>{album.title}</Link>
                  </th>
                  <td><Link to={artistPath(artist._id)}>{artist.name}</Link></td>
                  <td>{yearOf(album) ?? '—'}</td>
                  <td>{album.numberTracks}</td>
                  <td>{formatCompact(album.copiesSold)}</td>
                  <td>{formatMoney(album.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
