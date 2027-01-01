const PATHS = {
  play: <path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11.3-7.2c.6-.4.6-1.4 0-1.8L8.6 3.9C7.9 3.500 7 4 7 4.8z" fill="currentColor" stroke="none" />,
  pause: <path d="M7 4.500h3.200v15H7zM13.800 4.500H17v15h-3.200z" fill="currentColor" stroke="currentColor" strokeLinejoin="round" />,
  next: <path d="M5 5.500l10 6.500-10 6.500zM18.500 5v14" fill="currentColor" />,
  previous: <path d="M19 5.500L9 12l10 6.500zM5.500 5v14" fill="currentColor" />,
  shuffle: <path d="M3 7h3.500c5 0 6 10 11 10H21M3 17h3.500c1.800 0 3-1.300 4-3M13.500 10c1-1.700 2.200-3 4-3H21M18 4l3 3-3 3M18 14l3 3-3 3" />,
  repeat: <path d="M17 3l3.500 3.500L17 10M3.500 11.500v-1a4 4 0 014-4h13M7 21l-3.500-3.500L7 14M20.500 12.500v1a4 4 0 01-4 4h-13" />,
  heart: <path d="M12 20s-7.500-4.600-9-9.400C2 7.300 4.200 4.500 7.400 4.500c2 0 3.600 1.100 4.600 2.800 1-1.700 2.600-2.800 4.600-2.800 3.200 0 5.400 2.800 4.400 6.100C19.500 15.400 12 20 12 20z" />,
  search: <><circle cx="11" cy="11" r="6.500" /><path d="M16 16l4.500 4.500" /></>,
  home: <path d="M4 11l8-7 8 7v8.500a.5.5 0 01-.5.500H15v-6H9v6H4.500a.5.5 0 01-.5-.5z" />,
  library: <path d="M4 4v16M9 4v16M14 5l5.500 14.500" />,
  artist: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  down: <path d="M6 9l6 6 6-6" />,
  back: <path d="M15 5l-7 7 7 7" />,
  up: <path d="M6 15l6-6 6 6" />,
  queue: <path d="M4 6h16M4 12h10M4 18h10M18 12v8l4-4z" />,
  volume: <path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM16.500 9a4.500 4.500 0 010 6M19 6.500a8 8 0 010 11" />,
  mute: <path d="M4 9.500v5h3.500L13 19V5L7.500 9.500zM17 9.500l5 5M22 9.500l-5 5" />,
  playNext: <path d="M4 6h16M4 12h8M4 18h8M18 13v8M14 17h8" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4" />,
  trash: <path d="M4.500 7h15M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.4 1.4M17.300 17.300l1.4 1.4M18.700 5.300l-1.4 1.4M6.700 17.300l-1.4 1.4" /></>,
  moon: <path d="M20 14.500A8.500 8.500 0 019.500 4 8.500 8.500 0 1020 14.500z" />,
  auto: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 010 16z" fill="currentColor" /></>,
  grid: <path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  external: <path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" />,
  keyboard: <path d="M3 6.500h18v11H3zM7 10.500h.01M11 10.500h.01M15 10.500h.01M8 14h8" />,
  grip: <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" strokeWidth="2.6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
};

export function Icon({ name, size = 20, filled = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}
