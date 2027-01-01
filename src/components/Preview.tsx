import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { clsx } from 'kbach-react';
import { CodeLines, CopyButton } from './CodeBlock';
import { classesWithOffsets } from 'kbach-react/tools';
import { enableDragScroll } from '../lib/dragScroll';
import { dontSend, stayInExample } from '../lib/exampleLinks';
import { useScrollLock } from '../lib/scrollLock';
import { BASE } from '../lib/versions';
import { onPickedScreen, screenMarks, screensOf, type Screen } from '../reference/screens';
import { ChevronDownIcon, MonitorIcon, PhoneIcon, ReloadIcon, TabletIcon } from './icons';

/** The flat classes in `html`, in the order they're written. */
const classesIn = (html: string) => [...html.matchAll(/\sclass="([^"]*)"/g)].flatMap((m) => classesWithOffsets(m[1]).map((c) => c.cls));

/**
 * The HTML with variant groups (`hover:(a b)`) written as flat classes, as a build hands them to
 * the browser. So the first paint matches the safelisted kbach.css; the code shown keeps the grouped
 * form. With `picked`, its screen variants look at the box around it (reference/screens.ts).
 */
function asBuilt(html: string, picked: boolean): string {
  if (BASE) html = html.replaceAll('src="/examples/', `src="${BASE}/examples/`);
  if (!picked && !html.includes(':(')) return html;
  return html.replace(/(\sclass=")([^"]*)"/g, (_, attr: string, cls: string) => attr + classesWithOffsets(cls).map((c) => (picked ? onPickedScreen(c.cls) : c.cls)).join(' ') + '"');
}

const SCREENS = {
  phone: { name: 'Phone', Icon: PhoneIcon },
  tablet: { name: 'Tablet', Icon: TabletIcon },
  desktop: { name: 'Desktop', Icon: MonitorIcon },
};

/**
 * How much smaller an example is drawn, so a wide screen fits in the column: 768px at 0.8, 1024px at
 * 0.62. On a phone that's far too small to start with, so there an example starts as a phone shows it.
 */
const SMALLER = {
  tablet: `[zoom:0.4] md:[zoom:0.8]`,
  desktop: `[zoom:0.3] md:[zoom:0.62]`,
  // an example with nothing but sm: fits as it is, except on a phone
  sm: `[zoom:0.45] md:[zoom:1]`,
  // as it opens: by the window, like the example's own variants
  start: { md: `md:[zoom:0.8]`, lg: `md:[zoom:0.8] lg:[zoom:0.62]` },
};

/** Which screen an example that nobody picked one for looks like: the window's. Nothing while building. */
function useWindowScreen(screens: Screen[]): Screen | null {
  return useSyncExternalStore(
    (changed) => {
      addEventListener('resize', changed);
      return () => removeEventListener('resize', changed);
    },
    () => (innerWidth < 640 ? 'phone' : innerWidth < 1024 && screens.includes('tablet') ? 'tablet' : 'desktop'),
    () => null,
  );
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
 * cut short until it's opened. `script` runs in it, each time its HTML is written. With `replay` it plays when it's first seen, and a button plays it again.
 */
export function Preview({ html, title, mark, replay, script }: { html: string; title?: string; mark?: string[]; replay?: boolean; script?: string }) {
  const long = linesAt(html, 90) > FOLD_OVER;
  const longOnPhone = linesAt(html, 30) > FOLD_OVER;
  const [open, setOpen] = useState(!longOnPhone);
  const box = useRef<HTMLDivElement>(null);
  const icons = /<kb-(icon|brand)/.test(html);
  /** The example has come near the screen: its icons can be drawn. */
  const [near, setNear] = useState(false);
  const figure = useRef<HTMLElement>(null);
  const code = useId();
  const classes = classesIn(html);
  const screens = screensOf(classes);
  const windowScreen = useWindowScreen(screens);
  const [picked, setPicked] = useState<Screen | null>(null);
  const wide = classes.some((c) => /(^|:)lg:/.test(c)) ? 'lg' : classes.some((c) => /(^|:)md:/.test(c)) ? 'md' : null;
  /** Each play is a new number, and so new elements, which start their animations again. */
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (box.current) styleNewClasses(box.current);
  }, [html, round, picked]);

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

  // <kb-icon> and <kb-brand> in an example: kbach-icons' elements, as its CDN scripts define them on a
  // plain page. The scripts hold every icon and logo, so they load as an example comes near the
  // screen, and each example's icons are drawn only then (withIconsWaiting).
  useEffect(() => {
    if (!icons || near || !box.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        setNear(true);
        if (html.includes('<kb-icon')) import('kbach-icons/element').then((m) => m.defineIconElement(window));
        if (html.includes('<kb-brand')) import('kbach-icons/brands/element').then((m) => m.defineBrandElement(window));
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [html, icons, near]);

  const shown = asBuilt(icons && !near ? withIconsWaiting(html) : html, picked !== null);

  // (a Function, not a <script>: its names stay its own)
  useEffect(() => {
    if (script) new Function(script)();
  }, [script, shown, round]);

  // an example's <dialog> is over the page: the page behind it stays still
  const [dialogOpen, setDialogOpen] = useState(false);
  useScrollLock(dialogOpen);
  useEffect(() => {
    const el = box.current;
    if (!el || !html.includes('<dialog')) return;
    const look = new MutationObserver(() => setDialogOpen(!!el.querySelector('dialog:modal')));
    look.observe(el, { subtree: true, childList: true, attributeFilter: ['open'] });
    return () => look.disconnect();
  }, [html]);

  const toggle = () => {
    setOpen(!open);
    // folding long code from its end: bring the example back into view
    if (open && figure.current && figure.current.getBoundingClientRect().top < 0) requestAnimationFrame(() => figure.current?.scrollIntoView({ block: 'start' }));
  };

  return (
    <figure ref={figure} data-preview="" className="m-0 my-6 scroll-mt-[calc(var(--bar)+1rem)] overflow-hidden rounded-xl border border-line bg-snippet">
      {title && <figcaption className="border-b border-line bg-panel px-4 py-2 text-[13px] font-medium text-muted">{title}</figcaption>}
      {screens.length > 0 && (
        <div role="group" aria-label="Screen" className="flex justify-end gap-1 border-b border-line bg-panel px-2 py-1.5">
          {screens.map((screen) => {
            const { name, Icon } = SCREENS[screen];
            return (
              <button
                key={screen}
                type="button"
                aria-pressed={(picked ?? windowScreen) === screen}
                onClick={() => setPicked(screen)}
                className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-gold active:text-ink aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-sm pointer-coarse:h-11"
              >
                <Icon className="size-4" />
                {name}
              </button>
            );
          })}
        </div>
      )}
      <div
        data-preview-canvas=""
        onClick={stayInExample}
        onSubmit={dontSend}
        className={clsx(screens.length ? 'p-4' : 'p-5 sm:p-8', `relative overflow-x-auto bg-card [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px]`)}
      >
        {/* (one that plays when it's seen isn't shown before: it would play twice) */}
        <div key={round} ref={box} className={clsx(replay && round === 0 && 'opacity-0', picked ? [screenMarks(picked), picked === 'phone' ? 'mx-auto max-w-[375px]' : SMALLER[!wide ? 'sm' : picked === 'desktop' && wide === 'md' ? 'tablet' : picked]] : wide && SMALLER.start[wide])} dangerouslySetInnerHTML={{ __html: shown }} />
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
