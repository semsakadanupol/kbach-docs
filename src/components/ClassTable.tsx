import { useEffect, useMemo, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import { listItems, type PrettyBlock } from '../reference/prettyCss';
import { WebOnly, WorksIn, type TableSupport } from './Support';
import { ChevronDownIcon } from './icons';

/** A row, as scripts/browser-support.mjs writes it: a page loads no engine to show its tables. */
export interface ClassData {
  cls: string;
  /** Its CSS; missing for a class added while `next dev` runs. */
  blocks?: PrettyBlock[];
  swatch?: string;
  /** It does nothing on React Native (src/reference/native.ts). */
  webOnly?: boolean;
}

interface Line {
  text: string;
  depth: number;
  /** a wrapper's own line ("@media (…) {", "}"), drawn quieter */
  frame?: boolean;
}

/** More lines than this and a row starts folded. */
const FOLD_AFTER = 5;

/**
 * The lines of a row. Folded, one line per declaration. Unfolded, a long comma list (font stack,
 * shadow layers) puts each item on its own line.
 */
function toLines(blocks: PrettyBlock[], unfolded: boolean): Line[] {
  const out: Line[] = [];
  const decl = (text: string, depth: number) => {
    const m = /^([^:]+):\s*(.*);$/.exec(text);
    const items = m ? listItems(m[2]) : [];
    if (!unfolded || !m || items.length < 3 || text.length < 56) {
      out.push({ text, depth });
      return;
    }
    out.push({ text: m[1] + ':', depth });
    items.forEach((item, i) => out.push({ text: item + (i < items.length - 1 ? ',' : ';'), depth: depth + 1 }));
  };
  for (const b of blocks) {
    if (!b.label) {
      for (const l of b.lines) decl(l, 0);
      continue;
    }
    out.push({ text: b.label + ' {', depth: 0, frame: true });
    for (const l of b.lines) decl(l, 1);
    out.push({ text: '}', depth: 0, frame: true });
  }
  return out;
}

function StyleCell({ blocks }: { blocks: PrettyBlock[] }) {
  const [unfolded, setUnfolded] = useState(false);
  const [cut, setCut] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => toLines(blocks, unfolded), [blocks, unfolded]);
  const tall = toLines(blocks, false).length > FOLD_AFTER + 1;
  const shown = unfolded || !tall ? lines : lines.slice(0, FOLD_AFTER);

  // whether a folded line is cut off by the column's width (it changes with the window)
  useEffect(() => {
    const el = box.current;
    if (!el || unfolded) return;
    // (it reports once at the start too, after the browser has laid the page out)
    const ro = new ResizeObserver(() => setCut([...el.children].some((c) => c.scrollWidth > c.clientWidth + 1)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [unfolded, blocks]);

  if (blocks.length === 0) return <span className="font-sans text-red-7 dark:text-red-4">No CSS</span>;
  const foldable = tall || cut || unfolded;
  const hidden = tall && !unfolded ? toLines(blocks, false).length - FOLD_AFTER : 0;

  // A tap on the text opens and closes the row; the arrow's target is 44px. A text selection
  // doesn't toggle it.
  const toggleFromText = () => {
    if (foldable && !window.getSelection()?.toString()) setUnfolded((u) => !u);
  };

  return (
    <div className="flex items-start gap-1">
      <div ref={box} onClick={toggleFromText} className={clsx('min-w-0 flex-1', foldable && 'cursor-pointer')}>
        {shown.map((l, i) => (
          <span
            key={i}
            style={l.depth ? { paddingLeft: l.depth * 2 + 'ch' } : undefined}
            className={clsx('block', unfolded ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'truncate', l.frame && 'text-faint')}
          >
            {l.text}
          </span>
        ))}
        {hidden > 0 && (
          <button type="button" onClick={() => setUnfolded(true)} className="font-sans text-xs text-faint hover:text-accent active:text-accent">
            {hidden} more {hidden === 1 ? 'line' : 'lines'}
          </button>
        )}
      </div>
      {foldable && (
        <button
          type="button"
          onClick={() => setUnfolded((u) => !u)}
          aria-expanded={unfolded}
          aria-label={unfolded ? 'Show less' : 'Show all of it'}
          title={unfolded ? 'Show less' : 'Show all of it'}
          className="relative grid size-6 shrink-0 place-items-center rounded-md text-faint transition-colors after:absolute after:-inset-2.5 hover:bg-raised hover:text-ink active:bg-raised active:text-ink"
        >
          <ChevronDownIcon className={clsx('text-[13px] transition-transform duration-200', unfolded && 'rotate-180')} />
        </button>
      )}
    </div>
  );
}

/** A table with more rows than this starts folded… */
const FOLD_OVER = 7;
/** …showing this many. */
const FOLDED_ROWS = 5;

/**
 * A reference table for "::classes p-{0,1,2} …": each class with the CSS the engine makes. It uses
 * Kbach's default theme, not the site's, so it shows what a fresh project gets.
 *
 * A long table shows its first rows and a "Show all" row. The class column never wraps; the styles
 * column takes the rest (w-full max-w-0 lets the cell truncate).
 */
export function ClassTable({ rows, support }: { rows: ClassData[]; support?: TableSupport }) {
  const foldable = rows.length > FOLD_OVER;
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shown = foldable && !open ? rows.slice(0, FOLDED_ROWS) : rows;
  // every class here is web only: say it once, above the table, instead of on every row
  const allWeb = support?.native === 'none';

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
      {support && <WorksIn support={support} />}
      {/* Below sm, each row is stacked, the class on its own line and its CSS under it at the full
          width: side by side, a phone left the CSS only a few characters. */}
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
                  <WebOnly className="ml-2 -translate-y-px align-middle font-sans" />
                )}
              </td>
              <td className="w-full max-w-0 py-2 pr-2 pl-4 leading-6 text-muted max-sm:block max-sm:w-auto max-sm:max-w-none max-sm:py-0">
                {r.blocks ? <StyleCell blocks={r.blocks} /> : <span className="font-sans text-faint">Restart next dev to see its CSS</span>}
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
