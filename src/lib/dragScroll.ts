// A mouse drags a scroll-snap row the way a finger swipes it (2026-12-01, the user: "Scroll snap
// section add mouse grab for pc"). For elements marked data-drag-scroll inside a docs preview: the
// same attribute the Interactivity page's script uses on a reader's own page, so the example works
// here as its copied code would. Touch screens and trackpads scroll a snap row already; only a
// mouse needs this. Snapping is off while the mouse holds the row (it would pull each step back).
// On release the row GLIDES to an item, the next one that way after a flick, else the nearest, and
// snapping comes back on once it's there. (Turning snapping straight back on made the browser jump
// to the nearest item in one frame: after a slow drag the row teleported back, 2026-12-01, the
// user: "so buggy when am hold long not quick swap".) The click that ends a drag doesn't reach
// what the mouse was on.

const MOVE = 5; // px before a press counts as a drag

/** Where `row` stops for each item it snaps to, along x (its scroll-snap-align: start, center or end). */
export function snapStops(row: HTMLElement): number[] {
  const box = row.getBoundingClientRect();
  const max = row.scrollWidth - row.clientWidth;
  const stops: number[] = [];
  for (const item of Array.from(row.children) as HTMLElement[]) {
    const align = getComputedStyle(item).scrollSnapAlign.split(' ').pop();
    if (!align || align === 'none') continue;
    const ib = item.getBoundingClientRect();
    const start = ib.left - box.left - row.clientLeft + row.scrollLeft;
    const stop = align === 'center' ? start + ib.width / 2 - row.clientWidth / 2 : align === 'end' ? start + ib.width - row.clientWidth : start;
    stops.push(Math.max(0, Math.min(max, stop)));
  }
  return stops;
}

/** The stop to settle on from where the row is: the next one `dir` (1 or -1) after a flick, else the nearest. */
export function settleStop(stops: number[], now: number, dir: number): number | null {
  if (!stops.length) return null;
  const ahead = dir ? stops.filter((s) => (dir > 0 ? s > now + 1 : s < now - 1)) : [];
  const pool = ahead.length ? ahead : stops;
  return pool.reduce((a, b) => (Math.abs(b - now) < Math.abs(a - now) ? b : a));
}

export function enableDragScroll(root: HTMLElement): () => void {
  let drag: { row: HTMLElement; x: number; left: number; lastX: number; t: number; v: number; moved: boolean } | null = null;
  let swallowClick = false;
  // each row's own inline scroll-snap-type, kept from when a drag first turned snapping off (a
  // grab during the glide must not keep "none" as the one to put back)
  const ownSnap = new Map<HTMLElement, string>();

  const down = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const row = (e.target as Element).closest?.<HTMLElement>('[data-drag-scroll]');
    if (!row || !root.contains(row) || row.scrollWidth <= row.clientWidth) return;
    drag = { row, x: e.clientX, left: row.scrollLeft, lastX: e.clientX, t: performance.now(), v: 0, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    if (!(e.buttons & 1)) return up();
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < MOVE) return;
      drag.moved = true;
      if (!ownSnap.has(drag.row)) ownSnap.set(drag.row, drag.row.style.scrollSnapType);
      drag.row.style.scrollSnapType = 'none';
      drag.row.setPointerCapture?.(e.pointerId);
    }
    drag.row.scrollLeft = drag.left - dx;
    const now = performance.now();
    drag.v = (drag.lastX - e.clientX) / Math.max(8, now - drag.t);
    drag.lastX = e.clientX;
    drag.t = now;
  };
  const up = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    swallowClick = true;
    setTimeout(() => (swallowClick = false), 0);
    const flick = Math.abs(d.v) > 0.2 && performance.now() - d.t < 80 ? Math.sign(d.v) : 0;
    const now = d.row.scrollLeft;
    const stop = settleStop(snapStops(d.row), now, flick);
    const snapBack = () => {
      // (not while the row is held again: that drag puts it back when it ends)
      if (drag?.row === d.row || !ownSnap.has(d.row)) return;
      d.row.style.scrollSnapType = ownSnap.get(d.row)!;
      ownSnap.delete(d.row);
    };
    if (stop === null || Math.abs(stop - now) < 1) return snapBack();
    // glide there with snapping still off, then it's on again (scrollend, or a timer where there's none)
    d.row.scrollTo({ left: stop, behavior: 'smooth' });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      d.row.removeEventListener('scrollend', finish);
      snapBack();
    };
    d.row.addEventListener('scrollend', finish);
    setTimeout(finish, 900);
  };
  const click = (e: MouseEvent) => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  };
  const dragStart = (e: DragEvent) => {
    // a picture or a link in the row would be dragged out instead
    if ((e.target as Element).closest?.('[data-drag-scroll]')) e.preventDefault();
  };

  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  root.addEventListener('click', click, true);
  root.addEventListener('dragstart', dragStart);
  return () => {
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    root.removeEventListener('click', click, true);
    root.removeEventListener('dragstart', dragStart);
  };
}
