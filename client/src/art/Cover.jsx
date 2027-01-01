import { memo, useId, useState } from 'react';
import { hueOf, PRESSING, rng } from '../lib/random.js';
import { cx } from '../lib/format.js';

// Original, generated sleeves. Used whenever a record has no `image`.
const ok = (l, c, h) => `oklch(${l} ${c} ${(h + 360) % 360})`;
const stop = (offset, color) => <stop offset={offset} style={{ stopColor: color }} />;

function orbit({ random, ink, a, b, deep }) {
  const x = 55 + random() * 90;
  const y = 55 + random() * 90;
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      {[150, 118, 88, 60, 34].map((r, i) => (
        <circle key={r} cx={x + i * 4} cy={y - i * 3} r={r} style={{ fill: i % 2 ? deep : i === 4 ? b : a }} opacity={1 - i * 0.04} />
      ))}
      <circle cx={x + 16} cy={y - 12} r="9" style={{ fill: ink }} />
    </>
  );
}

function horizon({ random, ink, a, b, deep, sky }) {
  const ridge = (base, swing) => {
    const points = Array.from({ length: 6 }, (_, i) => `${i * 40},${base + (random() - 0.5) * swing}`);
    return `0,200 ${points.join(' ')} 200,200`;
  };
  const x = 60 + random() * 80;
  return (
    <>
      <rect width="200" height="200" fill={`url(#${sky})`} />
      <circle cx={x} cy="92" r="46" style={{ fill: ink }} />
      {[100, 112, 122].map((y, i) => (
        <rect key={y} x={x - 50} y={y} width="100" height={2 + i * 2} style={{ fill: a }} />
      ))}
      <polygon points={ridge(138, 44)} style={{ fill: b }} />
      <polygon points={ridge(164, 34)} style={{ fill: deep }} />
    </>
  );
}

function tiles({ random, ink, a, b, deep }) {
  const colors = [a, b, ink, a, b];
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = (i % 4) * 50;
        const y = Math.floor(i / 4) * 50;
        const turn = Math.floor(random() * 4) * 90;
        const color = colors[Math.floor(random() * colors.length)];
        return random() < 0.16 ? (
          <circle key={i} cx={x + 25} cy={y + 25} r="17" style={{ fill: color }} />
        ) : (
          <path key={i} d={`M${x} ${y}h50a50 50 0 0 1-50 50z`} transform={`rotate(${turn} ${x + 25} ${y + 25})`} style={{ fill: color }} />
        );
      })}
    </>
  );
}

function skyline({ random, ink, a, b, deep, sky }) {
  return (
    <>
      <rect width="200" height="200" fill={`url(#${sky})`} />
      <circle cx={40 + random() * 120} cy={34 + random() * 30} r={16 + random() * 14} style={{ fill: ink }} />
      {Array.from({ length: 11 }, (_, i) => {
        const h = 36 + random() * 116;
        return <rect key={i} x={i * 19 - 4} y={200 - h} width="15" height={h + 10} rx="7.5" style={{ fill: i % 3 === 0 ? a : i % 3 === 1 ? deep : b }} />;
      })}
    </>
  );
}

function eclipse({ random, a, deep, sky }) {
  const x = 78 + random() * 44;
  const y = 80 + random() * 40;
  const r = 58 + random() * 12;
  const shift = (random() < 0.5 ? -1 : 1) * (16 + random() * 18);
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      {[r + 16, r + 34].map((ring) => (
        <circle key={ring} cx={x} cy={y} r={ring} fill="none" strokeWidth="1" style={{ stroke: a }} opacity="0.45" />
      ))}
      <circle cx={x} cy={y} r={r} fill={`url(#${sky})`} transform={`rotate(180 ${x} ${y})`} />
      <circle cx={x + shift} cy={y - shift * 0.45} r={r * 0.9} style={{ fill: deep }} />
    </>
  );
}

function halftone({ random, ink, a, b, deep }) {
  const fx = 30 + random() * 140;
  const fy = 30 + random() * 140;
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      {Array.from({ length: 121 }, (_, i) => {
        const x = (i % 11) * 20 - 0;
        const y = Math.floor(i / 11) * 20;
        const distance = Math.hypot(x - fx, y - fy);
        const r = Math.max(1.4, 11 - distance / 15);
        return <circle key={i} cx={x} cy={y} r={r} style={{ fill: distance < 46 ? ink : distance < 104 ? a : b }} />;
      })}
    </>
  );
}

function arches({ random, ink, a, b, deep }) {
  const colors = [a, deep, b, deep, ink];
  const x = 70 + random() * 60;
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      <circle cx={x < 100 ? 158 : 42} cy="42" r="20" style={{ fill: ink }} />
      {colors.map((color, i) => {
        const r = 94 - i * 18;
        return <path key={i} d={`M${x - r} 210V160a${r} ${r} 0 0 1 ${r * 2} 0v50z`} style={{ fill: color }} />;
      })}
    </>
  );
}

function ribbons({ random, ink, a, b, deep }) {
  const colors = [a, b, ink, a, b];
  return (
    <>
      <rect width="200" height="200" style={{ fill: deep }} />
      {colors.map((color, i) => {
        const y = 34 + i * 34;
        const lift = 22 + random() * 44;
        return (
          <path key={i} d={`M-10 ${y} C 50 ${y - lift}, 110 ${y + lift}, 210 ${y - lift / 2} v ${16 - i} C 110 ${y + lift + 18}, 50 ${y - lift + 18}, -10 ${y + 18} z`} style={{ fill: color }} />
        );
      })}
    </>
  );
}

const STYLES = [orbit, horizon, tiles, skyline, eclipse, ribbons, halftone, arches];

const Generated = memo(function Generated({ seed, className }) {
  const sky = useId();
  const random = rng(`${PRESSING}art:${seed}`);
  const hue = hueOf(seed);
  const draw = STYLES[Math.floor(random() * STYLES.length)];
  const colors = {
    a: ok(0.7, 0.17, hue),
    b: ok(0.62, 0.16, hue + (random() < 0.5 ? 55 : -65)),
    deep: ok(0.27, 0.08, hue - 20),
    ink: ok(0.94, 0.06, hue + 40),
  };
  return (
    <svg className={cx('art', className)} viewBox="0 0 200 200" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          {stop(0, colors.deep)}
          {stop(0.62, colors.b)}
          {stop(1, colors.a)}
        </linearGradient>
      </defs>
      {draw({ random, sky, ...colors })}
    </svg>
  );
});

function Picture({ src, seed, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <Generated seed={seed} className={className} />;
  return <img className={cx('art', className)} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

export function Cover({ seed, image, className }) {
  return image ? <Picture key={image} src={image} seed={seed} className={className} /> : <Generated seed={seed} className={className} />;
}

export function Portrait({ name = '', image, className }) {
  const [failed, setFailed] = useState(null);
  const id = useId();
  const hue = hueOf(name);
  if (image && failed !== image) {
    return <img className={cx('portrait', className)} src={image} alt="" loading="lazy" onError={() => setFailed(image)} />;
  }
  const initials = name.replace(/^the\s+/i, '').split(/[\s-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  const random = rng(`face:${name}`);
  return (
    <svg className={cx('portrait', className)} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          {stop(0, ok(0.74, 0.15, hue + 35))}
          {stop(1, ok(0.4, 0.13, hue - 35))}
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${id})`} />
      <circle cx={30 + random() * 140} cy={20 + random() * 60} r={40 + random() * 30} style={{ fill: ok(0.86, 0.1, hue + 80) }} opacity="0.35" />
      <circle cx={30 + random() * 140} cy={140 + random() * 60} r={60 + random() * 30} style={{ fill: ok(0.25, 0.09, hue) }} opacity="0.4" />
      <text x="100" y="102" textAnchor="middle" dominantBaseline="central" className="portrait-initials">{initials || '?'}</text>
    </svg>
  );
}
