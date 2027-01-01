import { prefs, cycleTheme } from '../data/prefs.js';
import { useStore } from '../lib/store.js';
import { cx } from '../lib/format.js';
import { IconButton } from './controls.jsx';
import { Icon } from './Icon.jsx';
import { Link } from './Link.jsx';

const LINKS = [
  ['home', '#/', 'Home', 'home'],
  ['library', '#/library', 'Library', 'library'],
  ['artists', '#/artists', 'Artists', 'artist'],
  ['liked', '#/liked', 'Liked', 'heart'],
];

const SECTION = { album: 'library', artist: 'artists' };
const THEME_ICON = { system: 'auto', light: 'sun', dark: 'moon' };

export function Nav({ route, onSearch, onHelp }) {
  const theme = useStore(prefs, (s) => s.theme);
  const likes = useStore(prefs, (s) => Object.keys(s.likes).length);
  const active = SECTION[route.name] ?? route.name;

  return (
    <>
      <header className="topbar">
        <Link to="#/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          Undertone
        </Link>
        <span className="topbar-actions">
          <IconButton icon="search" label="Search" onClick={onSearch} />
          <IconButton icon={THEME_ICON[theme]} label={`Theme: ${theme}. Change theme`} onClick={cycleTheme} />
        </span>
      </header>

      <header className="rail">
        <Link to="#/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <span className="rail-label">Undertone</span>
        </Link>
        <button type="button" className="rail-search" onClick={onSearch} title="Search" aria-keyshortcuts="Control+K Meta+K">
          <Icon name="search" size={18} />
          <span className="rail-label">Search</span>
          <kbd className="rail-label" aria-hidden="true">⌘K</kbd>
        </button>
        <nav aria-label="Main">
          {LINKS.map(([id, to, label, icon]) => (
            <Link key={id} to={to} className={cx('rail-link', active === id && 'is-active')} aria-current={active === id ? 'page' : undefined} title={label}>
              <Icon name={icon} />
              <span className="rail-label">{label}</span>
              {id === 'liked' && likes > 0 && <small className="rail-label">{likes}</small>}
            </Link>
          ))}
        </nav>
        <div className="rail-foot">
          <IconButton icon={THEME_ICON[theme]} label={`Theme: ${theme}. Change theme`} onClick={cycleTheme} />
          <IconButton icon="keyboard" label="Keyboard shortcuts" onClick={onHelp} />
        </div>
      </header>

      <nav className="tabbar" aria-label="Main">
        {LINKS.map(([id, to, label, icon]) => (
          <Link key={id} to={to} className={cx(active === id && 'is-active')} aria-current={active === id ? 'page' : undefined}>
            <Icon name={icon} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
