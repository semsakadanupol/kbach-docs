import { useRef, useState, type ReactNode } from 'react';
import { clsx } from '@kbach/react';
import { ChevronDownIcon } from './icons';

export interface ClassRow {
  cls: string;
  swatch?: string | null;
  /** The CSS; undefined while the engine loads (a placeholder bar keeps the row's height). */
  styles?: ReactNode;
  /** It does nothing on React Native (src/reference/native.ts). */
  webOnly?: boolean;
}

/** A table with more rows than this starts folded… */
const FOLD_OVER = 10;
/** …showing this many. */
const FOLDED_ROWS = 8;

/**
 * The reference table's markup. It's drawn at once, with every class name
 * (they're known from the Markdown alone) and a placeholder for each row's
 * CSS, so the page doesn't jump when the engine arrives: a link to a section
 * below a table still lands in the right place.
 *
 * No scroll box inside the page: a long table shows its first rows and a
 * "Show all" row, and unfolds into the page.
 *
 * The class column is as wide as its longest class, never wrapping; the
 * styles column takes the rest (w-full max-w-0 is what lets a table cell's
 * lines truncate instead of stretching the table).
 */
export function ClassTableFrame({ rows }: { rows: ClassRow[] }) {
  const foldable = rows.length > FOLD_OVER;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shown = foldable && !open ? rows.slice(0, FOLDED_ROWS) : rows;
  // every class here is web only: say it once, above the table, instead of on every row
  const allWeb = rows.length > 0 && rows.every((r) => r.webOnly);

  const toggle = () => {
    setOpen((o) => !o);
    // folding a long table back up from its bottom: bring its top back into view
    if (open) {
      requestAnimationFrame(() => {
        const el = box.current;
        if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
      });
    }
  };

  return (
    <div ref={box} data-class-table className="my-6 scroll-mt-24 overflow-hidden rounded-xl border border-line bg-card">
      {allWeb && (
        <p className="flex items-center gap-2 border-b border-line bg-panel/60 px-4 py-2 text-[13px] text-muted">
          {/* (one line, never squeezed: on a phone the note beside it wrapped it into "Web / only") */}
          <span className="shrink-0 rounded-full border border-line bg-panel px-1.5 text-[10.5px] leading-4 font-medium whitespace-nowrap text-faint">Web only</span>
          None of these classes do anything on React Native.
        </p>
      )}
      {/* Below sm, each row is stacked, the class on its own line and its CSS under it at the full
          width: side by side, a phone left the CSS a few characters ("touch-ac…", 2026-12-01). */}
      <table className="w-full border-collapse text-left font-mono text-[13px] max-sm:block">
        <thead className="bg-panel font-sans max-sm:hidden">
          <tr>
            <th scope="col" className="w-px border-b border-line py-2.5 pr-6 pl-4 font-semibold whitespace-nowrap text-ink">
              Class
            </th>
            <th scope="col" className="border-b border-line px-4 py-2.5 font-semibold text-ink">
              Styles
            </th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {shown.map((r) => (
            <tr key={r.cls} className="border-b border-line align-top last:border-b-0 max-sm:block max-sm:py-1.5">
              <td className="py-2 pr-6 pl-4 leading-6 whitespace-nowrap text-accent max-sm:block max-sm:py-0 max-sm:pr-4">
                {r.swatch && (
                  <span
                    aria-hidden="true"
                    style={{ background: r.swatch }}
                    className="mr-2 inline-block size-3.5 -translate-y-px rounded-sm align-middle ring-1 ring-black/10 dark:ring-white/15"
                  />
                )}
                {r.cls}
                {r.webOnly && !allWeb && (
                  <span
                    title="Does nothing on React Native"
                    className="ml-2 inline-block -translate-y-px rounded-full border border-line bg-panel px-1.5 align-middle font-sans text-[10.5px] leading-4 font-medium whitespace-nowrap text-faint"
                  >
                    Web only
                  </span>
                )}
              </td>
              <td className="w-full max-w-0 py-2 pr-2 pl-4 leading-6 text-muted max-sm:block max-sm:w-auto max-sm:max-w-none max-sm:py-0">
                {r.styles ?? <span aria-label="Loading" className="my-1.5 block h-3 w-44 max-w-full animate-pulse rounded bg-line" />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {foldable && (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className="flex w-full items-center justify-center gap-1.5 border-t border-line bg-panel/60 py-2 text-[13px] font-medium text-muted transition-colors hover:bg-panel hover:text-ink active:bg-panel active:text-ink"
        >
          {open ? 'Show fewer' : 'Show all {n} classes'.replace('{n}', String(rows.length))}
          <ChevronDownIcon className={clsx('text-sm transition-transform duration-200', open && 'rotate-180')} />
        </button>
      )}
    </div>
  );
}
