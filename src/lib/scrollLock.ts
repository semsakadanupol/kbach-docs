import { useEffect } from 'react';

// How many dialogs hold the lock now, and the page's own values to put back after the last one.
let holders = 0;
let saved = { overflow: '', paddingRight: '' };

/**
 * Keeps the page from scrolling while `on`: a dialog or drawer is over it, with a backdrop, and a
 * wheel or a finger on the backdrop would move the page behind. A list inside the dialog still
 * scrolls. Dialogs opened over each other share one lock. The page's scrollbar goes away, so its
 * width is kept as padding and nothing moves sideways.
 */
export function useScrollLock(on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    if (holders++ === 0) {
      const bar = window.innerWidth - root.clientWidth;
      saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
      root.style.overflow = 'hidden';
      if (bar > 0) root.style.paddingRight = bar + 'px';
    }
    return () => {
      if (--holders > 0) return;
      root.style.overflow = saved.overflow;
      root.style.paddingRight = saved.paddingRight;
    };
  }, [on]);
}
