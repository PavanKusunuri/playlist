import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * Native <dialog>: focus is trapped, Esc closes and focus returns to the opener.
 * Content stays mounted long enough for the CSS exit animation.
 */
export function Dialog({ open, onClose, label, className, exit = 260, lightDismiss = true, children }) {
  const ref = useRef(null);
  const [mounted, setMounted] = useState(open);

  if (open && !mounted) setMounted(true);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.querySelector('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open, mounted]);

  useEffect(() => {
    if (open || !mounted) return undefined;
    const timer = setTimeout(() => setMounted(false), exit);
    return () => clearTimeout(timer);
  }, [open, mounted, exit]);

  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => open && onClose()}
      onPointerDown={(e) => lightDismiss && e.target === ref.current && onClose()}
    >
      {mounted ? children : null}
    </dialog>
  );
}
