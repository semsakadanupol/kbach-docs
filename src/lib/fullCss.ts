/**
 * Turns on the site's whole stylesheet at the first scroll, touch, key press
 * or mouse movement. Returns the cleanup.
 *
 * The built pages carry only their own rules, inline, and link the whole
 * stylesheet `disabled` and for print, so it's fetched last and not applied
 * (scripts/inline-css.mjs). A page opened from a link comes without new HTML,
 * so its rules have to be there before the click: the reader moves, scrolls
 * or touches the screen before reaching a link, and the stylesheet arrives
 * then. In `next dev` the links aren't disabled and this finds nothing.
 */
export function loadFullCssOnFirstUse(): () => void {
  const events = ['pointerover', 'pointerdown', 'touchstart', 'keydown', 'focusin', 'popstate'] as const;
  const load = () => {
    stop();
    for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][disabled]')) {
      link.removeAttribute('media');
      link.disabled = false;
    }
  };
  const stop = () => {
    for (const e of events) window.removeEventListener(e, load, true);
    window.removeEventListener('scroll', load);
  };
  for (const e of events) window.addEventListener(e, load, { capture: true, passive: true });
  // the page's own scroll only (not captured): a box that scrolls itself as the page starts (the
  // color rows on /theme-colors) would load it right away
  window.addEventListener('scroll', load, { passive: true });
  return stop;
}
