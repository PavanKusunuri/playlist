import { Portrait } from '../art/Cover.jsx';
import { playTracks } from '../audio/player.js';
import { allTracks, shuffled } from '../audio/tracks.js';
import { AlbumCard } from '../components/AlbumCard.jsx';
import { PlayButton } from '../components/controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { SalesChart } from '../components/SalesChart.jsx';
import { removeArtist } from '../data/library.js';
import { navigate } from '../lib/router.js';
import { formatCompact, formatMoney, plural, prettyUrl, safeUrl } from '../lib/format.js';
import Missing from './Missing.jsx';

const sum = (albums, field) => albums.reduce((total, al) => total + (al[field] || 0), 0);

export default function Artist({ artists, route, onEdit }) {
  const artist = artists.find((a) => a._id === route.artistId);
  if (!artist) return <Missing what="artist" />;

  const albums = artist.albums ?? [];
  const site = safeUrl(artist.website);
  const stats = [
    ['Copies sold', formatCompact(sum(albums, 'copiesSold'))],
    ['Revenue', formatMoney(sum(albums, 'revenue'))],
    ['Net worth', formatMoney(artist.netWorth)],
    ['Years active', artist.yearsActive ?? '—'],
    ['Age', artist.age || '—'],
    ['Label', artist.labelName || '—'],
  ];

  const remove = () => {
    navigate('#/artists', { replace: true });
    removeArtist(artist._id);
  };

  return (
    <>
      <header className="artist-hero">
        <Portrait name={artist.name} image={artist.image} />
        <div>
          <p className="eyebrow">
            {artist.genre || 'Artist'}
            <span className="badge">{artist.retired ? 'Retired' : 'Active'}</span>
          </p>
          <h1 className={artist.name.length > 14 ? 'is-long' : undefined}>{artist.name}</h1>
          <div className="actions">
            {albums.length > 0 && (
              <>
                <PlayButton className="btn solid" label={artist.name} tracks={() => allTracks([artist])} match={(t) => t.artistId === artist._id}>
                  Play
                </PlayButton>
                <button type="button" className="btn ghost" onClick={() => playTracks(shuffled(allTracks([artist])))}>
                  <Icon name="shuffle" size={18} /> Shuffle
                </button>
              </>
            )}
            <button type="button" className="btn ghost" onClick={() => onEdit(artist._id)}>
              <Icon name="edit" size={18} /> Edit
            </button>
            <button type="button" className="btn ghost" onClick={remove}>
              <Icon name="trash" size={18} /> Delete
            </button>
          </div>
        </div>
      </header>

      <dl className="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {site && (
        <a className="site-link" href={site} target="_blank" rel="noreferrer">
          <Icon name="external" size={16} /> {prettyUrl(site)}
        </a>
      )}

      {albums.length > 0 ? (
        <>
          <section className="block" aria-labelledby="records-title">
            <div className="block-head">
              <h2 id="records-title">{plural(albums.length, 'record')}</h2>
            </div>
            <div className="album-grid">
              {[...albums].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0)).map((album) => (
                <AlbumCard key={album._id} artist={artist} album={album} place="artist" />
              ))}
            </div>
          </section>
          <section className="block">
            <SalesChart albums={albums} />
          </section>
        </>
      ) : (
        <div className="empty">
          <h2>No records yet</h2>
          <button type="button" className="btn solid" onClick={() => onEdit(artist._id)}>
            <Icon name="plus" size={18} /> Add a record
          </button>
        </div>
      )}
    </>
  );
}
