import { useLayoutEffect, useRef, ViewTransition } from 'react';
import { Cover } from '../art/Cover.jsx';
import { currentTrack, player } from '../audio/player.js';
import { useStore } from '../lib/store.js';
import { albumPath, artistPath } from '../lib/router.js';
import { IconButton, LikeButton } from './controls.jsx';
import { Link } from './Link.jsx';
import { Transport, Volume } from './PlayerDock.jsx';
import { Queue } from './Queue.jsx';
import { Scrubber } from './Scrubber.jsx';
import { Visualizer } from './Visualizer.jsx';

export function NowPlaying({ open, onClose }) {
  const ref = useRef(null);
  const track = useStore(player, currentTrack);
  const pull = useRef(null);
  const shown = open && Boolean(track);

  // A layout effect, so the dialog is on screen when the view transition takes its snapshot.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (shown && !dialog.open) {
      dialog.showModal();
      // Start on Play, so Space does what you expect.
      dialog.querySelector('.transport .primary')?.focus();
    } else if (!shown && dialog.open) dialog.close();
  }, [shown]);

  // Swipe down from the header or artwork to dismiss.
  const handlers = {
    onTouchStart: (e) => (pull.current = e.touches[0].clientY),
    onTouchEnd: (e) => {
      if (pull.current !== null && e.changedTouches[0].clientY - pull.current > 90) onClose();
      pull.current = null;
    },
  };

  return (
    <dialog
      ref={ref}
      className="now"
      aria-label="Now Playing"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => open && onClose()}
    >
      {shown && (
        <div className="now-layout">
          <div className="now-stage">
            <header {...handlers}>
              <IconButton icon="down" label="Close Now Playing" onClick={onClose} />
              <p>
                <small>Playing from</small>
                <Link to={albumPath(track.artistId, track.albumId)} onClick={onClose}>{track.albumTitle}</Link>
              </p>
              <span />
            </header>
            <div className="now-art" {...handlers}>
              <Visualizer />
              <ViewTransition name="now-art" share="morph">
                <div className="now-cover">
                  <Cover seed={track.albumTitle} image={track.image} />
                </div>
              </ViewTransition>
            </div>
            <div className="now-meta">
              <div>
                <h1>{track.title}</h1>
                <Link to={artistPath(track.artistId)} onClick={onClose}>{track.artistName}</Link>
              </div>
              <LikeButton track={track} />
            </div>
            <Scrubber track={track} />
            <Transport large />
            <Volume />
          </div>
          <Queue />
        </div>
      )}
    </dialog>
  );
}
