import { useSyncExternalStore } from 'react';
import { clsx } from '@kbach/react';
import { ONE_VIEW_MAX } from '../playground/panes';
import { Logo } from './Logo';

// What shows while the playground's code loads: its outline, in the reader's saved layout and
// split, so nothing moves when it arrives. Keep in step with Playground.tsx.

const LAYOUT_KEY = 'kbach-playground-panes';
const SPLIT_KEY = 'kbach-playground-split';

// the code lines' lengths, in % (a style, not w-2/5 classes: kbach.css only has the classes
// written in a className, and these would sit in a plain array)
const LINES = [40, 60, 50, 80, 66, 75, 33, 60, 50, 40];

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** `phone`: the result alone, with the Result / Code / Inspect bar under it. `auto`: the built page, which doesn't know the window: CSS picks (below). */
type Layout = { code: 'left' | 'right' | 'top' | 'bottom' | 'phone' | 'auto'; split: number };

/** Where the code sits and how much room it takes, as the playground will lay it out. */
function layout(): Layout {
  const saved = read(LAYOUT_KEY);
  let code: Layout['code'] = saved === 'right' || saved === 'top' || saved === 'bottom' ? saved : 'left';
  const width = window.innerWidth;
  if (width < ONE_VIEW_MAX || window.matchMedia('(pointer: coarse)').matches) code = 'phone';
  const split = Math.min(75, Math.max(25, Number(read(SPLIT_KEY)) || 45));
  return { code, split };
}

// as text, so the store hands React the same value until it really changes
const savedLayout = () => JSON.stringify(layout());
const DEFAULT = JSON.stringify({ code: 'auto', split: 45 } satisfies Layout);
const noSubscription = () => () => {};

/** An editor's lines while its code loads: here, and in the playground until CodeEditor.tsx has it. */
export function EditorLines() {
  return (
    <div className="min-h-0 flex-1 animate-pulse space-y-3 overflow-hidden px-4 py-3">
      {LINES.map((width, i) => (
        <div key={i} className="flex items-center gap-4">
          <span className="h-2 w-4 shrink-0 rounded bg-(--ed-skeleton)" />
          <span style={{ width: width + '%' }} className="h-2 rounded-full bg-(--ed-skeleton)" />
        </div>
      ))}
    </div>
  );
}

/**
 * The loading words over the preview, from the first frame until the preview shows its page. One
 * element the whole time, beside the outline, so it's the first text a phone paints.
 */
export function PlaygroundLoadingText() {
  const { code, split } = JSON.parse(useSyncExternalStore(noSubscription, savedLayout, () => DEFAULT)) as Layout;
  return (
    <p
      aria-hidden="true"
      style={code === 'auto' || code === 'phone' ? undefined : { [code]: split + '%' }}
      className={clsx(
        'pointer-events-none fixed inset-0 z-[51] grid place-items-center px-6 text-center text-lg font-medium text-muted',
        code === 'auto' && 'left-[45%] max-[1023px]:left-0 pointer-coarse:left-0',
      )}
    >
      Loading the playground…
    </p>
  );
}

export function PlaygroundLoading() {
  // The built page has no window or storage: it shows the default layout, the browser the reader's.
  // A phone and a tablet get theirs from CSS there, so nothing jumps when the page starts (1023px:
  // under ONE_VIEW_MAX).
  const { code, split } = JSON.parse(useSyncExternalStore(noSubscription, savedLayout, () => DEFAULT)) as Layout;
  const horizontal = code === 'left' || code === 'right';
  const phone = code === 'phone';
  const auto = code === 'auto';
  return (
    <div role="status" aria-label="Loading the playground" className="fixed inset-0 z-50 flex flex-col bg-page">
      {/* the header: the site's menu (under lg), the brand, the design, its kind; the site's links;
          the theme, GitHub, Menu and Share */}
      <div className="relative shrink-0 border-b border-line">
        <div className="@container flex h-14 items-center gap-2 px-4">
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <span className="size-5 shrink-0 animate-pulse rounded bg-raised lg:hidden" />
            <span className="hidden @min-[26rem]:block">
              <Logo source={64} shown={28} className="size-7 rounded-md ring-1 ring-gold/30" />
            </span>
            <span className="ml-2 h-5 w-20 animate-pulse rounded-full bg-raised" />
            <span className="ml-3 hidden h-9 w-56 animate-pulse rounded-lg bg-raised min-[1024px]:block pointer-coarse:hidden" />
          </span>
          <span className="hidden shrink-0 animate-pulse gap-6 px-3 lg:flex">
            <span className="h-3 w-9 rounded-full bg-raised" />
            <span className="h-3 w-9 rounded-full bg-raised" />
            <span className="h-3 w-20 rounded-full bg-raised" />
          </span>
          <span className="flex shrink-0 animate-pulse items-center justify-end gap-3 xl:flex-1">
            <span className="hidden size-5 rounded-full bg-raised @min-[20rem]:block" />
            <span className="hidden size-5 rounded-full bg-raised @min-[36rem]:block" />
            <span className="h-3 w-10 rounded-full bg-raised" />
            <span className="ml-1 h-9 w-16 rounded-lg bg-accent/30 pointer-coarse:h-11" />
          </span>
        </div>
      </div>

      <div className={clsx('flex min-h-0 flex-1', auto ? 'flex-row' : horizontal ? (code === 'right' ? 'flex-row-reverse' : 'flex-row') : code === 'bottom' ? 'flex-col-reverse' : 'flex-col')}>
        {/* the code: its files, lines, and the line under them (a phone or a tablet opens on the result) */}
        <div
          data-pane="code"
          style={auto ? undefined : horizontal ? { width: split + '%' } : { height: split + '%' }}
          className={clsx('min-h-0 shrink-0 flex-col overflow-hidden bg-(--ed-bg)', phone ? 'hidden' : 'flex', auto && 'w-[45%] max-[1023px]:hidden pointer-coarse:hidden')}
        >
          <div className="flex h-12 shrink-0 items-center border-b border-line bg-page px-4">
            <span className="flex flex-1 animate-pulse items-center gap-6">
              <span className="h-2.5 w-16 rounded-full bg-raised" />
              <span className="h-2.5 w-12 rounded-full bg-raised" />
              <span className="ml-auto h-2.5 w-16 rounded-full bg-raised" />
            </span>
          </div>
          <EditorLines />
          <div className="h-9 shrink-0 border-t border-line bg-page pointer-coarse:h-11" />
        </div>

        {/* the result: its bar, and the page */}
        <div data-pane="output" className={clsx('flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden', horizontal || auto ? 'border-l border-line max-[1023px]:border-l-0 pointer-coarse:border-l-0' : !phone && 'border-t border-line')}>
          <div className="flex h-12 shrink-0 items-center border-b border-line bg-page px-2">
            <span className="h-9 w-60 animate-pulse rounded-lg bg-raised" />
            <span className="ml-auto hidden h-2.5 w-12 animate-pulse rounded-full bg-raised sm:block" />
          </div>
          <div className="min-h-0 flex-1 bg-panel" />
        </div>
      </div>

      {/* a phone's Result / Code / Inspect bar (as PlaygroundParts' PhoneBar) */}
      {(phone || auto) && (
        <div data-pane="phone-bar" className={clsx('shrink-0 border-t border-line bg-page px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]', auto && 'min-[1024px]:pointer-fine:hidden')}>
          <div className="h-[52px] animate-pulse rounded-xl bg-raised" />
        </div>
      )}
    </div>
  );
}
