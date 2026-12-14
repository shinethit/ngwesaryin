// [v7.7.2 F-03] One consistent modal dismissal: backdrop tap and
// Escape close every modal the same way (previously only the
// transaction modal backdrop-closed and most modals ignored both).
import { useEffect } from 'react';
import type React from 'react';

export function useModalDismiss(onClose: () => void, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, enabled]);

  /** Spread onto the backdrop element: closes only when the tap
   *  lands on the backdrop itself, never on modal content. */
  const backdropProps = {
    onClick: (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) onClose();
    },
  };
  return { backdropProps };
}
