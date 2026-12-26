// The site's icons play their own @kbach/icons motion ("auto") once:
//
// - when the link or button they're in is hovered, reached with the keyboard, or tapped;
// - when a [data-icon-view] block (a callout, the home page's icons) scrolls into view;
// - when something asks (playIcon: the tick after a copy, the phone menu opening).
//
// A round always finishes, so a pointer leaving never cuts it off, and an icon that's playing
// isn't started again. Nothing moves for readers who ask for less motion. data-icon-still on an
// icon keeps it out (it moves in its own way already).
//
// The motions' CSS is about 35 KB zipped, so it's a file of its own, fetched when the first icon
// is about to play, and each icon's part goes into the page only when that icon plays.

const CONTROL = 'a, button, summary, [role="option"], [role="tab"]';
const ICONS = 'svg[data-icon]:not([data-icon-still])';
/** Between one icon's start and the next one's, where several play together (ms). */
const STEP = 60;

let motions: Promise<Record<string, string>> | undefined;
const load = () =>
  (motions ??= import('../components/siteMotions.generated').then(
    (m) => m.SITE_MOTIONS,
    (): Record<string, string> => ((motions = undefined), {}), // offline: still icons, and another try next time
  ));

const wantsLess = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays an icon's own motion once, from `delay` ms on. A logo has none: it pops a little. */
export async function playIcon(svg: SVGSVGElement, delay = 0): Promise<void> {
  const name = svg.dataset.icon;
  if (!name || svg.hasAttribute('data-playing') || wantsLess()) return;
  svg.setAttribute('data-playing', '');
  try {
    if (name === 'logo') {
      await svg.animate([{ scale: 1 }, { scale: 1.18, offset: 0.4 }, { scale: 0.96, offset: 0.7 }, { scale: 1 }], { duration: 520, delay, easing: 'ease-in-out' }).finished;
      return;
    }
    const css = (await load())[name];
    if (!css) return;
    const id = 'kb-own-' + name; // the id @kbach/icons gives it too, so a page has one copy
    if (!document.getElementById(id)) document.head.append(Object.assign(document.createElement('style'), { id, textContent: css }));
    svg.style.setProperty('--kb-icon-repeat', '1');
    svg.style.setProperty('--kb-icon-delay', delay + 'ms');
    svg.setAttribute('data-kb-own', name);
    const own = svg.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.animationName.startsWith(id));
    await Promise.all(own.map((a) => a.finished));
  } catch {
    // the icon left the page while it played
  } finally {
    svg.removeAttribute('data-kb-own');
    svg.removeAttribute('data-playing');
    svg.style.removeProperty('--kb-icon-repeat');
    svg.style.removeProperty('--kb-icon-delay');
  }
}

/** Plays every icon in an element, one just after another. */
export function playIcons(root: Element, delay = 0): void {
  root.querySelectorAll<SVGSVGElement>(ICONS).forEach((svg, i) => void playIcon(svg, delay + i * STEP));
}

/** Listens for the pointer, the keyboard and taps, for the whole site. Returns the cleanup. */
export function startIconMotion(): () => void {
  const control = (target: EventTarget | null) => (target instanceof Element ? target.closest(CONTROL) : null);
  const over = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    const c = control(e.target);
    // only on the way in, not between the button's own parts
    if (c && !(e.relatedTarget instanceof Node && c.contains(e.relatedTarget))) playIcons(c);
  };
  const focus = (e: FocusEvent) => {
    const c = control(e.target);
    if (c?.matches(':focus-visible')) playIcons(c);
  };
  // a finger's tap; a drag that scrolls ends in pointercancel, not here
  const tap = (e: PointerEvent) => {
    const c = e.pointerType === 'touch' ? control(e.target) : null;
    if (c) playIcons(c);
  };
  document.addEventListener('pointerover', over, { passive: true });
  document.addEventListener('focusin', focus);
  document.addEventListener('pointerup', tap, { passive: true });
  return () => {
    document.removeEventListener('pointerover', over);
    document.removeEventListener('focusin', focus);
    document.removeEventListener('pointerup', tap);
  };
}

/** Plays the icons of each [data-icon-view] block of this page when it comes into view, once. Returns the cleanup. */
export function playIconsInView(): () => void {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        // most of the way through the block's own rise (scrollReveal.ts)
        playIcons(e.target, 450);
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.4 },
  );
  document.querySelectorAll('[data-icon-view]').forEach((el) => io.observe(el));
  return () => io.disconnect();
}
