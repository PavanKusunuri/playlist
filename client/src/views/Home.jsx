import { useMemo, ViewTransition } from 'react';
import { Cover, Portrait } from '../art/Cover.jsx';
import { playTracks } from '../audio/player.js';
import { allTracks, shuffled, tracksFor } from '../audio/tracks.js';
import { AlbumCard, morph } from '../components/AlbumCard.jsx';
import { PlayButton, useIsPlayingFrom } from '../components/controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { Link } from '../components/Link.jsx';
import { Vinyl } from '../components/Vinyl.jsx';
import { prefs } from '../data/prefs.js';
import { useStore } from '../lib/store.js';
import { hueOf } from '../lib/random.js';
import { albumPath, artistPath } from '../lib/router.js';
import { formatCompact, plural, yearOf } from '../lib/format.js';

const ROOMS = [
  { name: 'Night drive', line: 'Neon, motorway, windows down', genres: ['synthwave', 'indie rock'], hue: 320 },
  { name: 'Deep focus', line: 'Keeps you company, stays out of the way', genres: ['lo-fi hip hop', 'ambient'], hue: 200 },
  { name: 'Slow morning', line: 'Kettle on, no rush', genres: ['folk', 'dream pop'], hue: 75 },
  { name: 'After hours', line: 'Low light, long chords', genres: ['jazz', 'neo-soul'], hue: 25 },
];

export const releases = (artists) =>
  artists
    .flatMap((artist) => (artist.albums ?? []).map((album) => ({ artist, album })))
    .sort((a, b) => new Date(b.album.date || 0) - new Date(a.album.date || 0));

function greeting(hour = new Date().getHours()) {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

const today = () => new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

function Spotlight({ artist, album }) {
  const key = `spotlight:${album._id}`;
  const armed = useStore(morph, (s) => s.card === key);
  const playing = useIsPlayingFrom((t) => t.albumId === album._id);
  const art = (
    <div className="sleeve">
      <Cover seed={album.title} image={album.image} />
    </div>
  );
  return (
    <section className="spotlight" aria-labelledby="spotlight-title" style={{ '--local': hueOf(album.title) }}>
      <div className="spotlight-copy">
        <p className="eyebrow">Latest pressing</p>
        <h2 id="spotlight-title">{album.title}</h2>
        <p className="spotlight-by">
          <Link to={artistPath(artist._id)}>{artist.name}</Link>
          <span>{[yearOf(album), plural(album.numberTracks || 0, 'track'), `${formatCompact(album.copiesSold)} sold`].filter(Boolean).join(' · ')}</span>
        </p>
        <div className="actions">
          <PlayButton className="btn solid" label={album.title} tracks={() => tracksFor(artist, album)} match={(t) => t.albumId === album._id}>
            Play
          </PlayButton>
          <Link className="btn ghost" to={albumPath(artist._id, album._id)} onClick={() => morph.set({ card: key })}>
            View record
          </Link>
        </div>
      </div>
      <div className="spotlight-art">
        <Vinyl seed={album.title} image={album.image} spinning={playing} />
        {armed ? (
          <ViewTransition name={`cover-${album._id}`} share="morph">
            {art}
          </ViewTransition>
        ) : (
          art
        )}
      </div>
    </section>
  );
}

export default function Home({ artists, onSearch, onAdd }) {
  const recent = useStore(prefs, (s) => s.recent);
  const all = useMemo(() => releases(artists), [artists]);
  const jumpBack = recent
    .map((r) => all.find(({ album }) => album._id === r.albumId))
    .filter(Boolean);

  if (!all.length) {
    return (
      <div className="empty">
        <h1>Your shelves are empty</h1>
        <p>Add an artist and their first record to start listening.</p>
        <button type="button" className="btn solid" onClick={onAdd}>
          <Icon name="plus" size={18} /> Add artist
        </button>
      </div>
    );
  }

  const [latest] = all;

  return (
    <>
      <header className="page-head home-head">
        <div>
          <p className="eyebrow">{today()}</p>
          <h1>{greeting()}.</h1>
        </div>
        <button type="button" className="ask" onClick={onSearch}>
          <Icon name="search" size={18} />
          <span>Try “retired jazz” or “over 1m copies”</span>
          <kbd>⌘K</kbd>
        </button>
      </header>

      <Spotlight {...latest} />

      {jumpBack.length > 0 && (
        <section className="block" aria-labelledby="jump-title">
          <h2 id="jump-title">Jump back in</h2>
          <ul className="jump">
            {jumpBack.map(({ artist, album }) => (
              <li key={album._id}>
                <span className="jump-art">
                  <Cover seed={album.title} image={album.image} />
                </span>
                <Link to={albumPath(artist._id, album._id)}>
                  <strong>{album.title}</strong>
                  <small>{artist.name}</small>
                </Link>
                <PlayButton className="jump-play" label={album.title} tracks={() => tracksFor(artist, album)} match={(t) => t.albumId === album._id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="block" aria-labelledby="rooms-title">
        <h2 id="rooms-title">Rooms</h2>
        <div className="rooms">
          {ROOMS.map((room) => {
            const matching = artists.filter((a) => room.genres.includes(a.genre?.toLowerCase()));
            const count = allTracks(matching).length;
            return (
              <button
                type="button"
                key={room.name}
                className="room"
                style={{ '--local': room.hue }}
                disabled={!count}
                onClick={() => playTracks(shuffled(allTracks(matching)))}
              >
                <span className="room-rings" aria-hidden="true" />
                <strong>{room.name}</strong>
                <span>{room.line}</span>
                <small>
                  <Icon name="play" size={12} /> {plural(count, 'track')}
                </small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="block" aria-labelledby="shelf-title">
        <div className="block-head">
          <h2 id="shelf-title">On the shelf</h2>
          <Link to="#/library" className="text-btn">All records</Link>
        </div>
        <div className="shelf">
          {all.slice(1, 11).map(({ artist, album }) => (
            <AlbumCard key={album._id} artist={artist} album={album} place="shelf" />
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="artists-title">
        <div className="block-head">
          <h2 id="artists-title">Artists</h2>
          <Link to="#/artists" className="text-btn">All artists</Link>
        </div>
        <ul className="faces">
          {artists.map((a) => (
            <li key={a._id}>
              <Link to={artistPath(a._id)}>
                <Portrait name={a.name} image={a.image} />
                <span>{a.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
