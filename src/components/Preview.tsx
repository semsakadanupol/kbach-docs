import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import { CodeLines, CopyButton } from './CodeBlock';
import { classesWithOffsets } from '@kbach/react/tools';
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

/** <kb-icon> under a name nothing answers to. Else the first example's script would draw the icons of the whole page at once. */
const withIconsWaiting = (html: string) => html.replace(/(<\/?kb)-(?=(?:icon|brand)\b)/g, '$1-later-');

/**
 * A build has every example's classes in the page's CSS (postcss.config.mjs), so no engine is loaded
 * for them. `next dev` reads content/ when it starts: there the engine styles a class added since.
 */
function styleNewClasses(root: Element) {
  if (process.env.NODE_ENV !== 'development') return;
  import('../lib/engine').then(({ loadEngine, styleTree }) => loadEngine().then(() => styleTree(root)));
}

/**
 * Once the block around `el` is nearly in (scrollReveal.ts): what plays before that is over before it
 * can be seen. Not at its end: the rise slows down a lot, and the example would stand there empty.
 */
async function arrived(el: Element) {
  // (the reveal hears that the block is on screen in this same frame, maybe after us)
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const block = el.closest('[data-prose] > *');
  const rising = () =>
    block?.getAnimations().some((a) => {
      const { delay = 0, duration } = a.effect!.getComputedTiming();
      return a.playState === 'running' && Number(a.currentTime) < delay + Number(duration) * NEARLY_IN;
    });
  while (rising()) await new Promise((r) => requestAnimationFrame(r));
}

/** This far through its time, a block's rise is four fifths done (it eases out). */
const NEARLY_IN = 0.35;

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
  const box = useRef<HTMLDivElement>(null);
  const icons = /<kb-(icon|brand)/.test(html);
  /** The example has come near the screen: its icons can be drawn. */
  const [near, setNear] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const code = useId();
  /** Each play is a new number, and so new elements, which start their animations again. */
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (box.current) styleNewClasses(box.current);
  }, [html, round]);

  useEffect(() => {
    if (!replay || !box.current) return;
    let left = false;
    const io = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        await arrived(e.target);
        if (!left) setRound((r) => r || 1);
      },
      { threshold: 0.5 },
    );
    io.observe(box.current);
    return () => {
      left = true;
      io.disconnect();
    };
  }, [replay]);

  // a row marked data-drag-scroll can be dragged with the mouse (lib/dragScroll.ts), as the
  // Interactivity page's script lets it on a reader's own page
  useEffect(() => (html.includes('data-drag-scroll') && box.current ? enableDragScroll(box.current) : undefined), [html]);

  // <kb-icon> and <kb-brand> in an example: @kbach/icons' elements, as its CDN scripts define them on a
  // plain page. The scripts hold every icon and logo, so they load as an example comes near the
  // screen, and each example's icons are drawn only then (withIconsWaiting).
  useEffect(() => {
    if (!icons || near || !box.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
        if (html.includes('<kb-icon')) import('@kbach/icons/element').then((m) => m.defineIconElement(window));
        if (html.includes('<kb-brand')) import('@kbach/icons/brands/element').then((m) => m.defineBrandElement(window));
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [html, icons, near]);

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
        {/* (one that plays when it's seen isn't shown before: it would play twice) */}
        <div key={round} ref={box} className={clsx(replay && round === 0 && 'opacity-0')} dangerouslySetInnerHTML={{ __html: withFlatClasses(icons && !near ? withIconsWaiting(html) : html) }} />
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
        {/* (content-visibility: code that's cut short is always this high, so the browser needn't lay it out until it's near the screen) */}
        <div id={code} inert={long && !open} className={clsx('pr-8', !open && (long ? 'max-h-60 overflow-hidden [content-visibility:auto] [contain-intrinsic-height:15rem] [mask-image:linear-gradient(#000_55%,transparent)]' : 'max-sm:max-h-60 max-sm:overflow-hidden max-sm:[content-visibility:auto] max-sm:[contain-intrinsic-height:15rem] max-sm:[mask-image:linear-gradient(#000_55%,transparent)]'))}>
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
