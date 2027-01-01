import { currentTrack, player, playTracks, toggle } from '../audio/player.js';
import { compose } from '../audio/compose.js';
import { useStore } from '../lib/store.js';
import { cx, formatTime } from '../lib/format.js';
import { Equalizer, LikeButton, QueueNextButton } from './controls.jsx';
import { Icon } from './Icon.jsx';

function Shape({ track }) {
  const { peaks } = compose(track.seed, track.genre);
  return (
    <svg className="shape" viewBox={`0 0 ${peaks.length * 3} 24`} preserveAspectRatio="none" aria-hidden="true">
      {peaks.map((v, i) => (
        <rect key={i} x={i * 3} y={12 - v * 11} width="1.8" height={v * 22} rx="0.9" />
      ))}
    </svg>
  );
}

export function TrackList({ tracks, showArtist = false }) {
  const currentId = useStore(player, (s) => currentTrack(s)?.id);
  const isPlaying = useStore(player, (s) => s.isPlaying);

  return (
    <ol className="tracks">
      {tracks.map((track, i) => {
        const current = track.id === currentId;
        return (
          <li key={track.id} className={cx('track', current && 'is-current')}>
            <span className="track-index" aria-hidden="true">
              {current && isPlaying ? <Equalizer /> : <span className="track-number">{showArtist ? i + 1 : track.number}</span>}
              <Icon name={current && isPlaying ? 'pause' : 'play'} size={14} />
            </span>
            <button type="button" className="track-title" aria-current={current || undefined} onClick={() => (current ? toggle() : playTracks(tracks, i))}>
              <span>{track.title}</span>
              {showArtist && <small>{track.artistName}</small>}
            </button>
            <Shape track={track} />
            <span className="track-time">{formatTime(track.duration)}</span>
            <span className="track-actions">
              <LikeButton track={track} />
              <QueueNextButton track={track} />
            </span>
          </li>
        );
      })}
    </ol>
  );
}
