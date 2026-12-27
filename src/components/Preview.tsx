import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import { CodeLines, CopyButton } from './CodeBlock';
import { classesWithOffsets } from '@kbach/react/tools';
import { styleTree, useEngine } from '../lib/engine';
import { enableDragScroll } from '../lib/dragScroll';
import { ChevronDownIcon, ReloadIcon } from './icons';

/**
 * The HTML with variant groups (`hover:(a b)`) written as flat classes, as a build hands them to
 * the browser. So the first paint matches the safelisted kbach.css; the code shown keeps the grouped
 * form.
 */
function withFlatClasses(html: string): string {
  if (!html.includes(':(')) return html;
  return html.replace(/(\sclass=")([^"]*)"/g, (_, attr: string, cls: string) => attr + classesWithOffsets(cls).map((c) => c.cls).join(' ') + '"');
}

/** Code with more lines than this on the screen starts cut short, so an example's result and its code fit on one. */
const FOLD_OVER = 14;
/** About how many lines the code takes when a line holds this many letters. */
const linesAt = (html: string, letters: number) => html.split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / letters)), 0);

/**
 * A live example from a "preview" fence: the result, and under it the code that makes it. `mark`
 * (mark="flex-1 gap-4") marks the classes the example is about. The code wraps, and long code is
 * cut short until it's opened. With `replay` it plays when it's first seen, and a button plays it again.
 */
export function Preview({ html, title, mark, replay }: { html: string; title?: string; mark?: string[]; replay?: boolean }) {
  const long = linesAt(html, 90) > FOLD_OVER;
  const longOnPhone = linesAt(html, 30) > FOLD_OVER;
  const [open, setOpen] = useState(!longOnPhone);
  const ready = useEngine();
  const box = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLElement>(null);
  const code = useId();
  /** Each play is a new number, and so new elements, which start their animations again. */
  const [round, setRound] = useState(0);

  useLayoutEffect(() => {
    if (ready && box.current) styleTree(box.current);
  }, [ready, html, round]);

  useEffect(() => {
    if (!replay || !ready || !box.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setRound(1);
      },
      { threshold: 0.5 },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [replay, ready]);

  // a row marked data-drag-scroll can be dragged with the mouse (lib/dragScroll.ts), as the
  // Interactivity page's script lets it on a reader's own page
  useEffect(() => (html.includes('data-drag-scroll') && box.current ? enableDragScroll(box.current) : undefined), [html]);

  // <kb-icon> and <kb-brand> in an example: @kbach/icons' elements, as its CDN scripts define them on a plain page
  useEffect(() => {
    if (html.includes('<kb-icon')) import('@kbach/icons/element').then((m) => m.defineIconElement(window));
    if (html.includes('<kb-brand')) import('@kbach/icons/brands/element').then((m) => m.defineBrandElement(window));
  }, [html]);

  const toggle = () => {
    setOpen(!open);
    // folding long code from its end: bring the example back into view
    if (open && figure.current && figure.current.getBoundingClientRect().top < 0) requestAnimationFrame(() => figure.current?.scrollIntoView({ block: 'start' }));
  };

  return (
    <figure ref={figure} data-preview="" className="m-0 my-6 scroll-mt-[calc(var(--bar)+1rem)] overflow-hidden rounded-xl border border-line bg-snippet">
      {title && <figcaption className="border-b border-line bg-panel px-4 py-2 text-[13px] font-medium text-muted">{title}</figcaption>}
      <div
        data-preview-canvas=""
        className="relative overflow-x-auto bg-card p-5 sm:p-8 [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px]"
      >
        {!ready && <div className="absolute inset-0 grid place-items-center text-sm text-faint">Loading the engine…</div>}
        <div key={round} ref={box} className={clsx('transition-opacity duration-300', ready ? 'opacity-100' : 'opacity-0')} dangerouslySetInnerHTML={{ __html: withFlatClasses(html) }} />
        {replay && (
          <button
            type="button"
            onClick={() => setRound((r) => r + 1)}
            aria-label="Play again"
            title="Play again"
            className="absolute right-2 bottom-2 grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:size-11"
          >
            <ReloadIcon className="size-4" />
          </button>
        )}
      </div>

      <div className="relative border-t border-line">
        <CopyButton text={html} tone="page" className="absolute top-2.5 right-2.5 z-[1] bg-snippet" />
        <div id={code} inert={long && !open} className={clsx('pr-8', !open && (long ? 'max-h-60 overflow-hidden [mask-image:linear-gradient(#000_55%,transparent)]' : 'max-sm:max-h-60 max-sm:overflow-hidden max-sm:[mask-image:linear-gradient(#000_55%,transparent)]'))}>
          <CodeLines code={html} lang="html" wrap mark={mark} />
        </div>
        {longOnPhone && (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls={code}
            className={clsx(
              'flex h-10 w-full items-center justify-center gap-1.5 border-t border-line text-[13px] font-medium text-muted transition-colors hover:bg-panel hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-panel active:text-ink pointer-coarse:h-11',
              !long && 'sm:hidden',
            )}
          >
            {open ? 'Show less code' : 'Show all the code'}
            <ChevronDownIcon className={clsx('text-sm transition-transform duration-200', open && 'rotate-180')} />
          </button>
        )}
      </div>
    </figure>
  );
}
