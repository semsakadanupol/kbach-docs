import { useEffect, useRef, useState, type RefObject } from 'react';

/** Less of the window covered than this (px) is the browser's own bars coming and going, not a keyboard. */
const KEYBOARD_MIN = 120;

/**
 * Fits a full-screen box into what a phone's on-screen keyboard leaves visible, and says whether
 * the keyboard is up. A phone draws its keyboard OVER the page: the window keeps its height, so
 * whatever sits at the bottom (the playground's key row) was behind it just when it was needed
 * (2026-12-18, the user). Only `visualViewport` tells what is still seen, on iOS and Android both.
 * `onUp` runs once the box has its new size.
 */
export function useKeyboardRoom(box: RefObject<HTMLElement | null>, onUp: () => void): boolean {
  const [up, setUp] = useState(false);
  const latest = useRef(onUp);
  useEffect(() => {
    latest.current = onUp;
  });
  useEffect(() => {
    const seen = window.visualViewport;
    if (!seen) return;
    let was = false;
    let frame = 0;
    const fit = () => {
      const el = box.current;
      if (!el) return;
      // (times the zoom: iOS zooms in on small text as it's focused, which shows less of the page too)
      const open = document.documentElement.clientHeight - seen.height * seen.scale > KEYBOARD_MIN;
      const px = (n: number) => (open ? n + 'px' : '');
      // (on the element, not through a render: iOS reports every step as the keyboard slides)
      Object.assign(el.style, { top: px(seen.offsetTop), left: px(seen.offsetLeft), width: px(seen.width), height: px(seen.height), right: open ? 'auto' : '', bottom: open ? 'auto' : '' });
      setUp(open);
      if (open && !was) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => latest.current());
      }
      was = open;
    };
    fit();
    seen.addEventListener('resize', fit);
    seen.addEventListener('scroll', fit);
    return () => {
      cancelAnimationFrame(frame);
      seen.removeEventListener('resize', fit);
      seen.removeEventListener('scroll', fit);
    };
  }, [box]);
  return up;
}
