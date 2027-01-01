import { IconButton } from './controls.jsx';
import { Dialog } from './Dialog.jsx';

const SHORTCUTS = [
  [['Ctrl / ⌘', 'K'], 'Search and commands'],
  [['/'], 'Search'],
  [['Space'], 'Play or pause'],
  [['←', '→'], 'Seek 5 seconds'],
  [['Shift', '←', '→'], 'Previous or next track'],
  [['M'], 'Mute'],
  [['L'], 'Like the current track'],
  [['F'], 'Open Now Playing'],
  [['T'], 'Change theme'],
  [['Ctrl / ⌘', 'Z'], 'Undo a delete'],
  [['?'], 'This list'],
];

export function Shortcuts({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} label="Keyboard shortcuts" className="help">
      <header>
        <h2>Keyboard shortcuts</h2>
        <IconButton icon="close" label="Close" onClick={onClose} data-autofocus />
      </header>
      <dl>
        {SHORTCUTS.map(([keys, what]) => (
          <div key={what}>
            <dt>{keys.map((k) => <kbd key={k}>{k}</kbd>)}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}
