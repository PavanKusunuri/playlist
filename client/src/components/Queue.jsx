import { useState } from 'react';
import { Cover } from '../art/Cover.jsx';
import { jumpTo, moveInQueue, player, removeFromQueue } from '../audio/player.js';
import { useStore } from '../lib/store.js';
import { cx, formatTime } from '../lib/format.js';
import { Equalizer, IconButton } from './controls.jsx';
import { Icon } from './Icon.jsx';

/** Drag to reorder, or focus a row and press Alt + ↑ / ↓. */
export function Queue() {
  const queue = useStore(player, (s) => s.queue);
  const index = useStore(player, (s) => s.index);
  const isPlaying = useStore(player, (s) => s.isPlaying);
  const [drag, setDrag] = useState(null);
  const [over, setOver] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const move = (from, to, title) => {
    if (to < 0 || to >= queue.length) return;
    moveInQueue(from, to);
    setAnnouncement(`${title} moved to position ${to + 1} of ${queue.length}`);
  };

  return (
    <div className="queue">
      <h2>
        Queue <small>{queue.length - index - 1} up next · drag or Alt + ↑↓ to reorder</small>
      </h2>
      <ol>
        {queue.map((track, i) => (
          <li
            key={`${track.id}-${queue.slice(0, i).filter((t) => t.id === track.id).length}`}
            className={cx(i === index && 'is-current', i < index && 'is-past', over === i && 'is-over')}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = 'move';
              setDrag(i);
            }}
            onDragOver={(e) => {
              if (drag === null) return;
              e.preventDefault();
              setOver(i);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (drag !== null) move(drag, i, queue[drag].title);
              setDrag(null);
              setOver(null);
            }}
            onDragEnd={() => {
              setDrag(null);
              setOver(null);
            }}
          >
            <span className="grip" aria-hidden="true">
              <Icon name="grip" size={16} />
            </span>
            <span className="queue-art">
              <Cover seed={track.albumTitle} image={track.image} />
            </span>
            <button
              type="button"
              className="queue-title"
              aria-current={i === index || undefined}
              onClick={() => jumpTo(i)}
              onKeyDown={(e) => {
                if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
                e.preventDefault();
                move(i, i + (e.key === 'ArrowUp' ? -1 : 1), track.title);
              }}
            >
              <span>{track.title}</span>
              <small>{track.artistName}</small>
            </button>
            {i === index && isPlaying ? <Equalizer /> : <span className="track-time">{formatTime(track.duration)}</span>}
            <IconButton icon="close" size={16} label={`Remove ${track.title} from queue`} disabled={i === index} onClick={() => removeFromQueue(i)} />
          </li>
        ))}
      </ol>
      <p className="sr-only" aria-live="polite">{announcement}</p>
    </div>
  );
}
