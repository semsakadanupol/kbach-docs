/** How much of an edge fades where there's more past it (px). */
const FADE = 24;

/**
 * A row of tabs or chips that may be wider than its room, with its scrollbar hidden: give it as
 * the row's `ref`. A finger or a trackpad scrolls it already; with this a mouse wheel does too (a
 * mouse had no way to reach the end), and an edge fades where there's more. data-scrolls says so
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
  // its room changes, or its items do
  const resized = new ResizeObserver(show);
  resized.observe(row);
  const changed = new MutationObserver(show);
  changed.observe(row, { childList: true, subtree: true, characterData: true });
  row.addEventListener('scroll', show, { passive: true });
  row.addEventListener('wheel', wheel, { passive: false });
  show();
  return () => {
    resized.disconnect();
    changed.disconnect();
    row.removeEventListener('scroll', show);
    row.removeEventListener('wheel', wheel);
  };
}
