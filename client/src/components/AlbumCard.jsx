import { memo, ViewTransition } from 'react';
import { Cover } from '../art/Cover.jsx';
import { tracksFor } from '../audio/tracks.js';
import { createStore, useStore } from '../lib/store.js';
import { albumPath, artistPath } from '../lib/router.js';
import { yearOf } from '../lib/format.js';
import { Link } from './Link.jsx';
import { PlayButton } from './controls.jsx';

// Only one element may own a view-transition name, so remember which card was opened.
export const morph = createStore({ card: null });

export const AlbumCard = memo(function AlbumCard({ artist, album, place }) {
  const key = `${place}:${album._id}`;
  const armed = useStore(morph, (s) => s.card === key);
  const to = albumPath(artist._id, album._id);
  const arm = () => morph.set({ card: key });

  const art = (
    <div className="sleeve">
      <Cover seed={album.title} image={album.image} />
    </div>
  );

  return (
    <article className="album-card">
      <div className="album-card-art">
        <Link to={to} onClick={arm} tabIndex={-1} aria-hidden="true">
          {armed ? (
            <ViewTransition name={`cover-${album._id}`} share="morph">
              {art}
            </ViewTransition>
          ) : (
            art
          )}
        </Link>
        <PlayButton className="card-play" label={album.title} tracks={() => tracksFor(artist, album)} match={(t) => t.albumId === album._id} />
      </div>
      <h3>
        <Link to={to} onClick={arm}>
          {album.title}
        </Link>
      </h3>
      <p>
        <Link to={artistPath(artist._id)}>{artist.name}</Link>
        {yearOf(album) ? ` · ${yearOf(album)}` : ''}
      </p>
    </article>
  );
});
