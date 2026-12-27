// The scroll reveal: every block of a docs page ([data-prose] > *) and the home page's
// [data-reveal] blocks rise in when they come on screen. Only what's on screen plays.
//
// How:
// - RootDocument.tsx marks the page before the first paint (data-kb-reveal); while marked,
//   motion.css keeps blocks hidden until revealed (data-revealed). Its script also plays the
//   first screen before React starts (the same rise: keep them alike); this marks those blocks
//   and skips them.
// - Shell.tsx starts this for each page. Blocks on screen rise in (40px, 0.8s, 70ms apart, the
//   first after 150ms), blocks above the screen are just shown, and the rest play when they
//   reach the bottom of the screen. One IntersectionObserver decides it all; nothing is
//   measured, which would force a layout.
// - A block before one that comes on screen has been passed and is just shown. The observer
//   can't report it after a jump over content-visibility sections (tests/e2e/home.mjs).
// - The icon browser's tiles ([data-reveal="tile"]) rise a little and follow their place on the
//   screen, so a grid comes in as one wave from its top left corner.
// - Blocks added later (a tab's content) are caught by a MutationObserver.
// - Without JavaScript or with reduced motion there's no mark; if this never runs, the mark
//   goes after 3s.
// - A page opened at a #heading: its first screen fades in without moving, so the heading stays
//   where the link points (tests/e2e/docs-site.mjs).
// - A finished animation leaves only data-revealed.
//
// On the dev server one console line says whether it runs, and why not.

const BLOCKS = '[data-prose] > *, [data-reveal]';
const RISE = [
  { opacity: 0, translate: '0 40px' },
  { opacity: 1, translate: '0 0' },
];
/** the first screen's: faint, not hidden, so there's something to read from the first paint */
const FIRST_RISE = [
  { opacity: 0.3, translate: '0 40px' },
  { opacity: 1, translate: '0 0' },
];
/** an icon's tile: a short way, since it's small */
const TILE = [
  { opacity: 0, translate: '0 16px' },
  { opacity: 1, translate: '0 0' },
];
/** a #heading's first screen: in place, so the jump to it lands where it should */
const FADE = [{ opacity: 0.3 }, { opacity: 1 }];
const TIMING = { duration: 800, easing: 'cubic-bezier(0.25, 1, 0.5, 1)', fill: 'backwards' as const };
const FIRST_SCREEN = { start: 150, step: 70, steps: 8 };
const SCROLLED = { step: 90, steps: 4 };

/** When a tile starts, by where it is: rows after one another on load, then each row from its left. */
const tileDelay = (r: DOMRectReadOnly, first: boolean) => (first ? 300 + Math.min(Math.max(r.top, 0) * 0.45, 500) : 0) + Math.min(r.left * 0.2, 300);

const say = (message: string) => {
  if (process.env.NODE_ENV === 'development') console.info('[kbach docs] scroll reveal: ' + message);
};

/** Starts the reveal for the page as it is now; returns the cleanup. */
export function startScrollReveal(): () => void {
  if (typeof window === 'undefined') return () => {};
  const html = document.documentElement;
  if (!html.hasAttribute('data-kb-reveal')) {
    say(matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off (the browser or the system asks for reduced motion)' : 'off (the page was not marked before it painted)');
    return () => {};
  }
  // says that it took over. Not on <html>: a changed attribute there makes the browser work out the
  // style of every element of the page again.
  (window as { __kbReveal?: boolean }).__kbReveal = true;

  const shown = (el: Element) => {
    el.removeAttribute('data-waiting');
    el.setAttribute('data-revealed', '');
  };
  // What the early script played: marked only now, since React has checked the HTML against its own.
  // The mark shows them from here, so their animations needn't after they end.
  const played = (window as { __kbPlayed?: Map<Element, Animation> }).__kbPlayed;
  played?.forEach((animation, el) => {
    shown(el);
    animation.effect?.updateTiming({ fill: 'backwards' });
  });
  played?.clear();
  const rise = (el: Element, delay: number, keyframes: Keyframe[] = RISE) => {
    shown(el);
    el.animate(keyframes, { ...TIMING, delay });
  };
  // opened at a #heading: the first screen fades in where it is
  const firstScreen = window.location.hash.length > 1 ? FADE : FIRST_RISE;
  // Blocks are never measured here: the observer's first report (every block, in page order) is the
  // first screen, the next ones are scrolling. Measuring would force a layout of the whole page.
  let firstReport = true;
  let onFirstScreen = 0;
  const waiting = new Set<Element>();
  const io = new IntersectionObserver(
    (entries) => {
      const first = firstReport;
      firstReport = false;
      let n = 0;
      let last: Element | null = null;
      for (const e of entries) {
        if (!e.isIntersecting) {
          // below the first screen: hidden, not faint (motion.css)
          if (first) e.target.setAttribute('data-waiting', '');
          continue;
        }
        if (!waiting.has(e.target)) continue;
        io.unobserve(e.target);
        waiting.delete(e.target);
        // no longer a block to reveal (the icons page's tiles, once someone searches)
        if (!e.target.matches(BLOCKS)) continue;
        // RootDocument.tsx's early pass got here first
        if (e.target.hasAttribute('data-revealed')) continue;
        if (!last || last.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_FOLLOWING) last = e.target;
        // jumped past (above the screen): just show it
        if (e.boundingClientRect.bottom <= 0) shown(e.target);
        else if (e.target.getAttribute('data-reveal') === 'tile') rise(e.target, tileDelay(e.boundingClientRect, first), TILE);
        else if (first) rise(e.target, FIRST_SCREEN.start + Math.min(onFirstScreen++, FIRST_SCREEN.steps) * FIRST_SCREEN.step, firstScreen);
        else rise(e.target, Math.min(n++, SCROLLED.steps) * SCROLLED.step);
      }
      // passed on the way: everything still waiting before the last block that came in
      if (last) {
        for (const el of waiting) {
          if (el.compareDocumentPosition(last) & Node.DOCUMENT_POSITION_FOLLOWING) {
            io.unobserve(el);
            waiting.delete(el);
            shown(el);
          }
        }
      }
      if (first) say(`on: ${onFirstScreen} blocks rise in on the first screen, the rest wait below it`);
    },
    // in as soon as any of it shows on screen; everything above the screen counts as in
    { rootMargin: '100000px 0px 0px 0px' },
  );

  /** One block, waiting to be on screen (once). */
  const take = (el: Element) => {
    if (el.hasAttribute('data-revealed') || waiting.has(el)) return;
    waiting.add(el);
    io.observe(el);
  };

  for (const el of document.querySelectorAll(BLOCKS)) take(el);

  // blocks that appear later
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      for (const node of r.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node.matches(BLOCKS)) take(node);
        for (const el of node.querySelectorAll(BLOCKS)) take(el);
      }
    }
  });
  mo.observe(document.body, { childList: true, subtree: true });

  return () => {
    io.disconnect();
    mo.disconnect();
    // Leaving the page only stops watching. Blocks still waiting stay hidden for the next start
    // (the next page, or the same page again: React's dev mode runs every effect twice).
  };
}
