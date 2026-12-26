/**
 * Overlays close with a movement, as they open with one. React takes a closed overlay out of the
 * page at once, so this puts it back for the moment it takes to leave, as a picture only: it takes
 * no clicks or focus, and screen readers and the page's own code no longer find it. Everything else
 * about closing (the focus, the scroll lock, what it did) has already happened, so nothing waits.
 *
 * Give `leave` as the `ref` of the overlay's outer element, or call it from a ref of your own and
 * return what it returns. The part that moves says how with data-leave; what's beside it (the
 * backdrop) fades.
 *
 *   pop     (or no value) back a little, and fades: a popup or menu
 *   sheet   down off a phone's screen; from sm, a popup
 *   left    out to the left: a drawer
 */
export function leave(node: HTMLElement | null): (() => void) | undefined {
  if (!node) return;
  return () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // a native dialog was above the page (the top layer), so it leaves from the end of <body>
    const native = node instanceof HTMLDialogElement;
    const parent = native ? document.body : node.parentElement;
    const next = native ? null : node.nextSibling;
    // (an element taken out and put back is scrolled to its top)
    const scrolled = [node, ...node.querySelectorAll<HTMLElement>('*')].filter((el) => el.scrollTop > 0).map((el) => [el, el.scrollTop] as const);
    // after React has taken it out, and before the next frame is drawn. Still there: only its ref
    // changed. Its parent gone too: the whole page changed.
    queueMicrotask(() => {
      if (node.isConnected || !parent?.isConnected) return;
      play(node, native, () => parent.insertBefore(node, next?.parentNode === parent ? next : null));
      for (const [el, top] of scrolled) el.scrollTop = top;
    });
  };
}

const TIMING: KeyframeAnimationOptions = { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.7, 0.2)', fill: 'forwards' };

function play(node: HTMLElement, native: boolean, putBack: () => void): void {
  node.inert = true;
  node.dataset.leaving = '';
  for (const el of [node, ...node.querySelectorAll('[role], [id], [aria-label]')]) for (const name of ['role', 'id', 'aria-label', 'aria-modal']) el.removeAttribute(name);
  node.setAttribute('aria-hidden', 'true');
  const extra: HTMLElement[] = [];
  if (native) {
    // (not open any more: shown by hand, over a backdrop like the one it had)
    node.style.display = 'block';
    node.style.zIndex = '60';
    const backdrop = document.createElement('div');
    backdrop.style.cssText = 'position:fixed;inset:0;z-index:59;pointer-events:none;background:rgb(0 0 0/.45);backdrop-filter:blur(3px)';
    document.body.append(backdrop);
    extra.push(backdrop);
  }
  putBack();

  const panels = node.dataset.leave !== undefined ? [node] : [...node.querySelectorAll<HTMLElement>('[data-leave]')];
  const moves = panels.map((panel) => {
    const how = panel.dataset.leave;
    if (how === 'left') return panel.animate({ transform: ['none', 'translateX(-100%)'] }, TIMING);
    if (how === 'sheet' && window.innerWidth < 640) return panel.animate({ transform: ['none', 'translateY(100%)'] }, { ...TIMING, duration: 240 });
    return panel.animate({ opacity: [1, 0], transform: ['none', 'translateY(8px) scale(0.97)'] }, { ...TIMING, duration: how === 'menu' ? 120 : 180 });
  });
  const beside = panels.includes(node) ? [] : ([...node.children] as HTMLElement[]).filter((el) => !panels.some((p) => el.contains(p)));
  for (const el of [...beside, ...extra]) moves.push(el.animate({ opacity: [getComputedStyle(el).opacity, '0'] }, TIMING));
  void Promise.allSettled(moves.map((m) => m.finished)).then(() => [node, ...extra].forEach((el) => el.remove()));
}
