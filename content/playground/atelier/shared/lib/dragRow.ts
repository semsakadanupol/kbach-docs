/**
 * Lets a mouse drag a row that scrolls sideways, as a finger does by itself; let go, it glides on
 * to a card. Returns what undoes it, so in React it's a ref: `<div ref={dragRow}>`.
 */
export function dragRow(row: HTMLElement | null) {
  if (!row) return;
  let from: { x: number; left: number } | null = null;
  let moved = false;

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !matchMedia('(hover: hover)').matches || e.pointerType !== 'mouse')
      return;
    from = { x: e.clientX, left: row.scrollLeft };
    moved = false;
  };
  const move = (e: PointerEvent) => {
    if (!from || (!moved && Math.abs(e.clientX - from.x) < 5)) return;
    if (!moved) {
      moved = true;
      row.setPointerCapture(e.pointerId);
      row.style.scrollSnapType = 'none'; // it would pull the row back at every step
    }
    row.scrollLeft = from.left - (e.clientX - from.x);
  };
  const up = () => {
    if (from && moved) {
      const [first, second] = row.children as HTMLCollectionOf<HTMLElement>;
      const step = second ? second.offsetLeft - first.offsetLeft : row.clientWidth;
      const way = Math.sign(row.scrollLeft - from.left);
      // the next card the way it was dragged; snapping is back once the row is there
      const card = Math.round(row.scrollLeft / step + way * 0.35);
      row.scrollTo({ left: card * step, behavior: 'smooth' });
      setTimeout(() => (row.style.scrollSnapType = ''), 600);
    }
    from = null;
  };

  row.addEventListener('pointerdown', down);
  row.addEventListener('pointermove', move);
  row.addEventListener('pointerup', up);
  row.addEventListener('pointercancel', up);
  return () => {
    row.removeEventListener('pointerdown', down);
    row.removeEventListener('pointermove', move);
    row.removeEventListener('pointerup', up);
    row.removeEventListener('pointercancel', up);
  };
}
