import { navigate } from '../lib/router.js';

/** A real anchor (open-in-new-tab still works) that routes through a Transition. */
export function Link({ to, onClick, children, ...props }) {
  return (
    <a
      href={to}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
