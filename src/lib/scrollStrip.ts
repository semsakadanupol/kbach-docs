/** How much of an edge fades where there's more past it (px). */
const FADE = 24;

/** How far the mouse moves, in px, before a press is a drag. */
const DRAG_FROM = 5;

/**
 * A row of tabs or chips that may be wider than its room, with its scrollbar hidden: give it as
 * the row's `ref`. A finger or a trackpad scrolls it already; with this a mouse does too, by its
 * wheel or by dragging the row as a finger would, and an edge fades where there's more. data-scrolls says so
 * to tests/e2e/responsive.mjs, which fails for a row that cuts its items off without this.
 */
export function scrollStrip(row: HTMLElement | null): (() => void) | undefined {
  if (!row) return;
  const room = () => row.scrollWidth - row.clientWidth;
  const show = () => {
    const more = room() > 1;
    row.toggleAttribute('data-scrolls', more);
    const left = more && row.scrollLeft > 1 ? FADE : 0;
    const right = more && row.scrollLeft < room() - 1 ? FADE : 0;
    const mask = left || right ? `linear-gradient(to right, transparent, #000 ${left}px, #000 calc(100% - ${right}px), transparent)` : '';
    row.style.maskImage = mask;
    row.style.setProperty('-webkit-mask-image', mask);
  };
  const wheel = (e: WheelEvent) => {
    // at either end, or for a sideways wheel, the browser does what it always does
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const to = Math.max(0, Math.min(room(), row.scrollLeft + e.deltaY));
    if (Math.abs(to - row.scrollLeft) < 1) return;
    e.preventDefault();
    row.scrollLeft = to;
  };
  // a drag with the mouse: the row follows, and glides on after a flick. What was pressed isn't
  // clicked at the end of one
  let drag: { x: number; left: number; lastX: number; t: number; speed: number; moved: boolean } | null = null;
  let swallow = false;
  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || room() <= 1) return;
    drag = { x: e.clientX, left: row.scrollLeft, lastX: e.clientX, t: performance.now(), speed: 0, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    if (!(e.buttons & 1)) return up();
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x) < DRAG_FROM) return;
      drag.moved = true;
      row.setPointerCapture(e.pointerId);
    }
    row.scrollLeft = drag.left - (e.clientX - drag.x);
    const now = performance.now();
    drag.speed = (drag.lastX - e.clientX) / Math.max(8, now - drag.t);
    drag.lastX = e.clientX;
    drag.t = now;
  };
  const up = () => {
    const d = drag;
    drag = null;
    if (!d?.moved) return;
    swallow = true;
    setTimeout(() => (swallow = false), 0);
    if (Math.abs(d.speed) > 0.2 && performance.now() - d.t < 80) row.scrollBy({ left: d.speed * 220, behavior: 'smooth' });
  };
  const click = (e: MouseEvent) => {
    if (!swallow) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  };
  // (a link in the row would be dragged out instead)
  const noDrag = (e: DragEvent) => room() > 1 && e.preventDefault();
  // its room changes, or its items do
  const resized = new ResizeObserver(show);
  resized.observe(row);
  const changed = new MutationObserver(show);
  changed.observe(row, { childList: true, subtree: true, characterData: true });
  row.addEventListener('scroll', show, { passive: true });
  row.addEventListener('wheel', wheel, { passive: false });
  row.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  row.addEventListener('click', click, true);
  row.addEventListener('dragstart', noDrag);
  show();
  return () => {
    resized.disconnect();
    changed.disconnect();
    row.removeEventListener('scroll', show);
    row.removeEventListener('wheel', wheel);
    row.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    row.removeEventListener('click', click, true);
    row.removeEventListener('dragstart', noDrag);
  };
}
