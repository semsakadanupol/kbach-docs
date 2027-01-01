'use client';

import { useRef, type PointerEvent, type RefObject } from 'react';
import { clsx } from 'kbach-react';
import { WINDOW } from '../playground/devices';
import { ResetIcon } from './icons';

// Desktop's window is resized by its edges, as on a computer, or by typing a size.

/** Which way an edge pulls: 1 to the right or down, -1 to the left, 0 not at all. */
export type Pull = { x: -1 | 0 | 1; y: 0 | 1 };

const EDGES: { label: string; pull: Pull; className: string; grip: string }[] = [
  { label: 'Resize the window from the left', pull: { x: -1, y: 0 }, className: `inset-y-0 -left-3 w-4 cursor-ew-resize pointer-coarse:-left-4 pointer-coarse:w-7`, grip: `h-10 w-1` },
  { label: 'Resize the window from the right', pull: { x: 1, y: 0 }, className: `inset-y-0 -right-3 w-4 cursor-ew-resize pointer-coarse:-right-4 pointer-coarse:w-7`, grip: `h-10 w-1` },
  { label: 'Resize the window from the bottom', pull: { x: 0, y: 1 }, className: `inset-x-0 -bottom-3 h-4 cursor-ns-resize pointer-coarse:-bottom-4 pointer-coarse:h-7`, grip: `h-1 w-10` },
  { label: 'Resize the window from its corner', pull: { x: 1, y: 1 }, className: `-right-3.5 -bottom-3.5 size-6 cursor-nwse-resize pointer-coarse:-right-4 pointer-coarse:-bottom-4 pointer-coarse:size-9`, grip: `size-2` },
];

/** What the window is resized by, over its edges. A double click gives it its first size back. */
export function WindowEdges({ size, onStart, onMove, onEnd, onSize }: { size: { w: number; h: number }; onStart: () => void; onMove: (pull: Pull, dx: number, dy: number) => void; onEnd: () => void; onSize: (w: number, h: number) => void }) {
  const from = useRef({ x: 0, y: 0 });
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    onEnd();
  };
  return EDGES.map(({ label, pull, className, grip }) => (
    <div
      key={label}
      role="separator"
      aria-label={label}
      aria-orientation={pull.x ? 'vertical' : 'horizontal'}
      aria-valuenow={pull.x ? size.w : size.h}
      aria-valuemin={pull.x ? WINDOW.least.w : WINDOW.least.h}
      aria-valuemax={pull.x ? WINDOW.most.w : WINDOW.most.h}
      tabIndex={0}
      title="Drag to resize; double-click for its first size"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = { x: e.clientX, y: e.clientY };
        onStart();
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && onMove(pull, e.clientX - from.current.x, e.clientY - from.current.y)}
      onPointerUp={up}
      onPointerCancel={up}
      onDoubleClick={() => onSize(WINDOW.size.w, WINDOW.size.h)}
      onKeyDown={(e) => {
        const by = e.shiftKey ? 50 : 10;
        const dx = pull.x ? (e.key === 'ArrowRight' ? by : e.key === 'ArrowLeft' ? -by : 0) * pull.x : 0;
        const dy = pull.y ? (e.key === 'ArrowDown' ? by : e.key === 'ArrowUp' ? -by : 0) : 0;
        if (!dx && !dy) return;
        e.preventDefault();
        onSize(size.w + dx, size.h + dy);
      }}
      className={clsx('group absolute z-10 grid touch-none place-items-center outline-none', className)}
    >
      <span className={clsx('rounded-full bg-ink/25 transition-colors group-hover:bg-gold group-focus-visible:bg-gold group-active:bg-gold', grip)} />
    </div>
  ));
}

/** The window's size, to read and to type. `boxes`: the two fields, for a drag to write in. */
export function WindowSizeFields({ size, percent, boxes, onSize }: { size: { w: number; h: number }; percent: number; boxes: RefObject<(HTMLInputElement | null)[]>; onSize: (w: number, h: number) => void }) {
  const take = () => {
    const [w, h] = boxes.current.map((b) => parseInt(b?.value ?? '', 10));
    if (w !== size.w || h !== size.h) onSize(w || size.w, h || size.h);
  };
  const field = (i: 0 | 1, label: string, value: number) => (
    <input
      // (typed in freely; a new size from elsewhere fills it again)
      key={label + value}
      ref={(el) => {
        boxes.current[i] = el;
      }}
      defaultValue={value}
      aria-label={label}
      inputMode="numeric"
      maxLength={4}
      onFocus={(e) => e.currentTarget.select()}
      onKeyDown={(e) => e.key === 'Enter' && take()}
      onBlur={take}
      className="h-5 w-9 rounded bg-white/15 text-center text-white outline-none focus:ring-1 focus:ring-gold pointer-coarse:h-8 pointer-coarse:w-12 pointer-coarse:text-base"
    />
  );
  return (
    <div role="group" aria-label="Window size" className="absolute right-3 bottom-2 flex items-center gap-1 rounded-md bg-scrim/60 px-1 py-0.5 font-mono text-[11px] text-white/90">
      {(size.w !== WINDOW.size.w || size.h !== WINDOW.size.h) && (
        <button type="button" onClick={() => onSize(WINDOW.size.w, WINDOW.size.h)} aria-label="Back to its first size" title={'Back to ' + WINDOW.size.w + ' × ' + WINDOW.size.h} className="grid size-5 place-items-center rounded hover:bg-white/20 active:bg-white/20 pointer-coarse:size-8">
          <ResetIcon />
        </button>
      )}
      {field(0, 'Window width', size.w)}×{field(1, 'Window height', size.h)}
      {percent < 100 && <span className="px-1">{percent}%</span>}
    </div>
  );
}
