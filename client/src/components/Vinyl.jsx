import { useRef, useState } from 'react';
import { Cover } from '../art/Cover.jsx';
import { position, seek } from '../audio/player.js';
import { cx } from '../lib/format.js';

const SECONDS_PER_TURN = 12;

const angle = (event, element) => {
  const box = element.getBoundingClientRect();
  return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
};

/** Drag the record to scrub. Keyboard users have the seek slider in the player. */
export function Vinyl({ seed, image, spinning, scrubbable }) {
  const drag = useRef(null);
  const [turn, setTurn] = useState(0);

  const down = (event) => {
    if (!scrubbable) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { last: angle(event, event.currentTarget), total: 0, from: position() };
  };
  const move = (event) => {
    const d = drag.current;
    if (!d) return;
    const now = angle(event, event.currentTarget);
    let delta = now - d.last;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    d.last = now;
    d.total += delta;
    setTurn((t) => t + delta);
  };
  const up = () => {
    const d = drag.current;
    drag.current = null;
    if (d && Math.abs(d.total) > 4) seek(d.from + (d.total / 360) * SECONDS_PER_TURN);
  };

  return (
    <div
      className={cx('vinyl', spinning && 'is-spinning', scrubbable && 'is-scrubbable')}
      aria-hidden="true"
      title={scrubbable ? 'Drag the record to scrub' : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className="vinyl-turn" style={{ rotate: `${turn}deg` }}>
        <div className="vinyl-disc">
          <div className="vinyl-label">
            <Cover seed={seed} image={image} />
          </div>
        </div>
      </div>
    </div>
  );
}
