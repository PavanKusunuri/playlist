import { compose } from '../audio/compose.js';
import { seek, usePosition } from '../audio/player.js';
import { formatTime } from '../lib/format.js';

/** The waveform is the song's real energy; a native range input sits on top for input and a11y. */
export function Scrubber({ track, times = true }) {
  const position = usePosition();
  const { peaks } = compose(track.seed, track.genre);
  const played = Math.min(100, (position / track.duration) * 100);

  return (
    <div className="scrubber" style={{ '--played': `${played}%` }}>
      {times && <span className="scrub-time">{formatTime(position)}</span>}
      <div className="scrub-wave">
        {[false, true].map((on) => (
          <div key={String(on)} className={on ? 'wave wave-on' : 'wave'} aria-hidden="true">
            {peaks.map((v, i) => (
              <i key={i} style={{ height: `${v * 100}%` }} />
            ))}
          </div>
        ))}
        <input
          type="range"
          min="0"
          max={Math.round(track.duration)}
          step="1"
          value={Math.round(position)}
          aria-label="Seek"
          aria-valuetext={`${formatTime(position)} of ${formatTime(track.duration)}`}
          onChange={(e) => seek(Number(e.target.value))}
        />
      </div>
      {times && <span className="scrub-time">{formatTime(track.duration)}</span>}
    </div>
  );
}
