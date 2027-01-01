import { currentTrack, player, playTracks, toggle, playNext } from '../audio/player.js';
import { prefs, toggleLike } from '../data/prefs.js';
import { toast } from '../data/toasts.js';
import { useStore } from '../lib/store.js';
import { cx } from '../lib/format.js';
import { Icon } from './Icon.jsx';

export function IconButton({ icon, label, active, className, size, filled, ...props }) {
  return (
    <button type="button" className={cx('icon-btn', active && 'is-active', className)} aria-label={label} title={label} {...props}>
      <Icon name={icon} size={size} filled={filled} />
    </button>
  );
}

export function LikeButton({ track, className }) {
  const liked = useStore(prefs, (s) => Boolean(s.likes[track.id]));
  return (
    <IconButton
      icon="heart"
      filled={liked}
      className={cx('like', className)}
      label={liked ? `Remove ${track.title} from Liked` : `Like ${track.title}`}
      aria-pressed={liked}
      active={liked}
      onClick={() => toggleLike(track)}
    />
  );
}

export function QueueNextButton({ track }) {
  return (
    <IconButton
      icon="playNext"
      label={`Play ${track.title} next`}
      onClick={() => {
        playNext(track);
        toast({ message: `“${track.title}” plays next` });
      }}
    />
  );
}

/** True while the queue is currently on a track that matches. */
export function useIsPlayingFrom(match) {
  return useStore(player, (s) => {
    const track = currentTrack(s);
    return Boolean(s.isPlaying && track && match(track));
  });
}

/** Play/pause for a collection: resumes if it is already the current one. */
export function PlayButton({ tracks, match, label, className, children }) {
  const playing = useIsPlayingFrom(match);
  const onClick = () => {
    const track = currentTrack();
    if (track && match(track)) toggle();
    else playTracks(typeof tracks === 'function' ? tracks() : tracks);
  };
  return (
    <button type="button" className={className} onClick={onClick} aria-label={`${playing ? 'Pause' : 'Play'} ${label}`}>
      <Icon name={playing ? 'pause' : 'play'} size={children ? 18 : 22} />
      {children && <span>{playing ? 'Pause' : children}</span>}
    </button>
  );
}

export function Equalizer() {
  return (
    <span className="equalizer" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
