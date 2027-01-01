import { useMemo } from 'react';
import { PlayButton } from '../components/controls.jsx';
import { Link } from '../components/Link.jsx';
import { TrackList } from '../components/TrackList.jsx';
import { prefs } from '../data/prefs.js';
import { useStore } from '../lib/store.js';
import { plural } from '../lib/format.js';

export default function Liked() {
  const likes = useStore(prefs, (s) => s.likes);
  const tracks = useMemo(() => Object.values(likes).sort((a, b) => b.likedAt - a.likedAt), [likes]);
  const ids = new Set(tracks.map((t) => t.id));

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">{plural(tracks.length, 'track')}</p>
          <h1>Liked</h1>
        </div>
        {tracks.length > 0 && (
          <PlayButton className="btn solid" label="liked tracks" tracks={tracks} match={(t) => ids.has(t.id)}>
            Play all
          </PlayButton>
        )}
      </header>
      {tracks.length ? (
        <TrackList tracks={tracks} showArtist />
      ) : (
        <div className="empty">
          <h2>Nothing here yet</h2>
          <p>
            Tap the heart on a track, or press <kbd>L</kbd> while it plays.
          </p>
          <Link className="btn solid" to="#/library">Browse the library</Link>
        </div>
      )}
    </>
  );
}
