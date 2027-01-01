import { useRef, ViewTransition } from 'react';
import { Cover } from '../art/Cover.jsx';
import {
  currentTrack, cycleRepeat, next, player, previous, setVolume, toggle, toggleMute, toggleShuffle,
} from '../audio/player.js';
import { useStore } from '../lib/store.js';
import { artistPath } from '../lib/router.js';
import { cx } from '../lib/format.js';
import { IconButton, LikeButton } from './controls.jsx';
import { Link } from './Link.jsx';
import { Scrubber } from './Scrubber.jsx';

export function Transport({ large }) {
  const isPlaying = useStore(player, (s) => s.isPlaying);
  const shuffle = useStore(player, (s) => s.shuffle);
  const repeat = useStore(player, (s) => s.repeat);
  return (
    <div className={cx('transport', large && 'is-large')}>
      <IconButton icon="shuffle" className="secondary" label="Shuffle" aria-pressed={shuffle} active={shuffle} onClick={toggleShuffle} />
      <IconButton icon="previous" className="skip-back" label="Previous track" onClick={previous} />
      <IconButton icon={isPlaying ? 'pause' : 'play'} className="primary" label={isPlaying ? 'Pause' : 'Play'} size={large ? 28 : 20} onClick={toggle} />
      <IconButton icon="next" label="Next track" onClick={next} />
      <span className="repeat secondary">
        <IconButton icon="repeat" label={`Repeat: ${repeat}`} aria-pressed={repeat !== 'off'} active={repeat !== 'off'} onClick={cycleRepeat} />
        {repeat === 'one' && <b aria-hidden="true">1</b>}
      </span>
    </div>
  );
}

export function Volume() {
  const volume = useStore(player, (s) => s.volume);
  const muted = useStore(player, (s) => s.muted);
  const value = muted ? 0 : Math.round(volume * 100);
  return (
    <div className="volume">
      <IconButton icon={value === 0 ? 'mute' : 'volume'} label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onClick={toggleMute} />
      <input type="range" min="0" max="100" value={value} aria-label="Volume" style={{ '--value': `${value}%` }} onChange={(e) => setVolume(e.target.value / 100)} />
    </div>
  );
}

export function PlayerDock({ expanded, onExpand }) {
  const track = useStore(player, currentTrack);
  const touch = useRef(null);
  if (!track) return null;

  // On phones: swipe sideways to skip, swipe up to open.
  const start = (e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
  const end = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? next : previous)();
    else if (dy < -40) onExpand();
  };

  const art = (
    <span className="dock-art">
      <Cover seed={track.albumTitle} image={track.image} />
    </span>
  );

  return (
    <section className="dock" aria-label="Player" onTouchStart={start} onTouchEnd={end}>
      <div className="dock-track">
        <button type="button" className="dock-open" onClick={onExpand} aria-label="Open Now Playing">
          {expanded ? art : (
            <ViewTransition name="now-art" share="morph">
              {art}
            </ViewTransition>
          )}
        </button>
        <span className="dock-text">
          <button type="button" className="dock-title" onClick={onExpand}>{track.title}</button>
          <Link to={artistPath(track.artistId)}>{track.artistName}</Link>
        </span>
        <LikeButton track={track} />
      </div>
      <div className="dock-centre">
        <Transport />
        <Scrubber track={track} />
      </div>
      <div className="dock-end">
        <Volume />
        <IconButton icon="queue" label="Open queue" onClick={onExpand} />
      </div>
    </section>
  );
}
