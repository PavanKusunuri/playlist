import { Portrait } from '../art/Cover.jsx';
import { Icon } from '../components/Icon.jsx';
import { Link } from '../components/Link.jsx';
import { artistPath } from '../lib/router.js';
import { plural } from '../lib/format.js';

export default function Artists({ artists, onAdd }) {
  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">{plural(artists.length, 'artist')}</p>
          <h1>Artists</h1>
        </div>
        <button type="button" className="btn solid" onClick={onAdd}>
          <Icon name="plus" size={18} /> Add artist
        </button>
      </header>

      {artists.length ? (
        <ul className="artist-grid">
          {artists.map((a) => (
            <li key={a._id}>
              <Link to={artistPath(a._id)}>
                <Portrait name={a.name} image={a.image} />
                <strong>{a.name}</strong>
                <span>{[a.genre, plural(a.albums?.length ?? 0, 'record')].filter(Boolean).join(' · ')}</span>
                {a.retired && <em className="badge">Retired</em>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <h2>No artists yet</h2>
          <p>Add the first one and their records will show up across the app.</p>
        </div>
      )}
    </>
  );
}
