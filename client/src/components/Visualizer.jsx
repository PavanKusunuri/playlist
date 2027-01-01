import { useEffect, useRef } from 'react';
import { getAnalyser, player } from '../audio/player.js';
import { useStore } from '../lib/store.js';

const BARS = 96;

/** A ring of the live spectrum around the sleeve. */
export function Visualizer() {
  const canvas = useRef(null);
  const isPlaying = useStore(player, (s) => s.isPlaying);

  useEffect(() => {
    const element = canvas.current;
    const context = element.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const levels = new Float32Array(BARS);
    let frame;

    const draw = () => {
      const size = element.clientWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (element.width !== Math.round(size * ratio)) element.width = element.height = Math.round(size * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, size, size);

      const analyser = getAnalyser();
      const data = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
      if (data && isPlaying && !still) analyser.getByteFrequencyData(data);

      context.strokeStyle = getComputedStyle(element).color;
      context.lineCap = 'round';
      context.lineWidth = Math.max(2, size / 220);
      const inner = size * 0.405;
      for (let i = 0; i < BARS; i += 1) {
        // Mirrored, so the ring is symmetrical.
        const half = i < BARS / 2 ? i : BARS - 1 - i;
        const target = data ? data[Math.floor((half / (BARS / 2)) * 80)] / 255 : 0;
        levels[i] += (target - levels[i]) * 0.35;
        const angle = (i / BARS) * Math.PI * 2 - Math.PI / 2;
        const length = 2 + levels[i] ** 1.6 * size * 0.09;
        context.globalAlpha = 0.25 + levels[i] * 0.75;
        context.beginPath();
        context.moveTo(size / 2 + Math.cos(angle) * inner, size / 2 + Math.sin(angle) * inner);
        context.lineTo(size / 2 + Math.cos(angle) * (inner + length), size / 2 + Math.sin(angle) * (inner + length));
        context.stroke();
      }
      if (isPlaying && !still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [isPlaying]);

  return <canvas ref={canvas} className="visualizer" aria-hidden="true" />;
}
