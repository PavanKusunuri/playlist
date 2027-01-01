import { useRef, ViewTransition } from 'react';
import { Cover } from '../art/Cover.jsx';
import { player, playTracks } from '../audio/player.js';
import { shuffled, tracksFor } from '../audio/tracks.js';
import { AlbumCard } from '../components/AlbumCard.jsx';
import { IconButton, PlayButton, useIsPlayingFrom } from '../components/controls.jsx';
import { Icon } from '../components/Icon.jsx';
import { Link } from '../components/Link.jsx';
import { TrackList } from '../components/TrackList.jsx';
import { Vinyl } from '../components/Vinyl.jsx';
import { useStore } from '../lib/store.js';
import { artistPath, goBack } from '../lib/router.js';
import { formatCompact, formatMoney, formatTime, plural, yearOf } from '../lib/format.js';
import Missing from './Missing.jsx';

/** The sleeve leans toward the pointer: a little depth, nothing more. */
function useTilt() {
  const ref = useRef(null);
  return {
    ref,
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return;
      const box = ref.current.getBoundingClientRect();
      ref.current.style.setProperty('--rx', `${((e.clientY - box.top) / box.height - 0.5) * -8}deg`);
      ref.current.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 8}deg`);
    },
    onPointerLeave: () => {
      ref.current.style.setProperty('--rx', '0deg');
      ref.current.style.setProperty('--ry', '0deg');
    },
  };
}

export default function Album({ artists, route }) {
  const tilt = useTilt();
  const artist = artists.find((a) => a._id === route.artistId);
  const album = artist?.albums?.find((al) => al._id === route.albumId);
  const isThis = (t) => t.albumId === album?._id;
  const playing = useIsPlayingFrom(isThis);
  const loaded = useStore(player, (s) => s.queue[s.index]?.albumId === album?._id);

  if (!album) return <Missing what="record" />;

  const tracks = tracksFor(artist, album);
  const length = tracks.reduce((total, t) => total + t.duration, 0);
  const others = artist.albums.filter((al) => al._id !== album._id);

  return (
    <>
      <IconButton icon="back" label="Back" className="back" onClick={() => goBack('#/library')} />
      <header className="album-hero">
        <div className={playing || loaded ? 'record is-out' : 'record'} {...tilt}>
          <Vinyl seed={album.title} image={album.image} spinning={playing} scrubbable={loaded} />
          <ViewTransition name={`cover-${album._id}`} share="morph">
            <div className="sleeve">
              <Cover seed={album.title} image={album.image} />
            </div>
          </ViewTransition>
        </div>
        <div className="album-info">
          <p className="eyebrow">{[yearOf(album), plural(tracks.length, 'track'), formatTime(length)].filter(Boolean).join(' · ')}</p>
          <h1 className={album.title.length > 14 ? 'is-long' : undefined}>{album.title}</h1>
          <p className="byline">
            <Link to={artistPath(artist._id)}>{artist.name}</Link>
          </p>
          <p className="facts">
            {formatCompact(album.copiesSold)} copies sold · {formatMoney(album.revenue)} revenue
          </p>
          {tracks.length > 0 && (
            <div className="actions">
              <PlayButton className="btn solid" label={album.title} tracks={tracks} match={isThis}>
                Play
              </PlayButton>
              <button type="button" className="btn ghost" onClick={() => playTracks(shuffled(tracks))}>
                <Icon name="shuffle" size={18} /> Shuffle
              </button>
            </div>
          )}
        </div>
      </header>

      {tracks.length ? <TrackList tracks={tracks} /> : <p className="empty">This record has no tracks yet.</p>}

      {others.length > 0 && (
        <section className="block" aria-labelledby="more-title">
          <h2 id="more-title">More from {artist.name}</h2>
          <div className="shelf">
            {others.map((al) => (
              <AlbumCard key={al._id} artist={artist} album={al} place="more" />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
