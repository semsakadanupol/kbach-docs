import { useSyncExternalStore } from 'react';
import { clsx } from '@kbach/react';
import { PHONE_MAX, SIDE_BY_SIDE_MIN } from '../playground/panes';
import { Logo } from './Logo';

// What shows while the playground's code (CodeMirror and all) loads: the
// playground's own outline, laid out as it will be (the reader's layout and
// split, kept in localStorage by Playground.tsx), so nothing moves when it
// arrives. Kept in step with Playground.tsx: the header, the editor with its
// tabs and gold status bar, the preview with its toolbar.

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

/** `phone`: the preview alone, with the Code / Preview bar under it. `auto`: the built page, which doesn't know the window: CSS picks (below). */
type Layout = { code: 'left' | 'right' | 'top' | 'bottom' | 'phone' | 'auto'; split: number };

/** Where the code sits and how much room it takes, as the playground will lay it out. */
function layout(): Layout {
  const saved = read(LAYOUT_KEY);
  let code: Layout['code'] = saved === 'right' || saved === 'top' || saved === 'bottom' ? saved : 'left';
  // the playground's content width: the window less its padding (p-2, md:p-3)
  const width = window.innerWidth - (window.innerWidth >= 768 ? 24 : 16);
  if (width < PHONE_MAX) code = 'phone';
  else if (width < SIDE_BY_SIDE_MIN) code = code === 'left' ? 'top' : code === 'right' ? 'bottom' : code;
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
 * The words over the preview's place, from the built page's first frame until the preview shows its
 * page. One element the whole time, beside the outline and not in it (2026-12-18): drawn again with
 * the outline, then the playground, it was gone before it had really shown, and the first text a
 * phone got was the toolbar's, seconds later (PageSpeed: largest paint).
 */
export function PlaygroundLoadingText() {
  const { code, split } = JSON.parse(useSyncExternalStore(noSubscription, savedLayout, () => DEFAULT)) as Layout;
  return (
    <p
      aria-hidden="true"
      style={code === 'auto' || code === 'phone' ? undefined : { [code]: split + '%' }}
      className={clsx(
        'pointer-events-none fixed inset-0 z-[51] grid place-items-center px-6 text-center text-lg font-medium text-muted',
        code === 'auto' && 'left-[45%] max-[783px]:top-[45%] max-[783px]:left-0 max-[655px]:top-0',
      )}
    >
      Loading the playground…
    </p>
  );
}

export function PlaygroundLoading() {
  // The built page has no window or storage: it shows the default layout, the browser the reader's.
  // A phone and a narrow window get theirs from CSS there, so nothing jumps when the page starts
  // (655px and 783px: PHONE_MAX and SIDE_BY_SIDE_MIN, plus the padding).
  const { code, split } = JSON.parse(useSyncExternalStore(noSubscription, savedLayout, () => DEFAULT)) as Layout;
  const horizontal = code === 'left' || code === 'right';
  const phone = code === 'phone';
  const auto = code === 'auto';
  return (
    <div role="status" aria-label="Loading the playground" className="fixed inset-0 z-50 flex flex-col bg-page p-2 md:p-3">
      {/* the header: the logo, the example, then HTML/React (from 40rem), Layout, ⋯, Share */}
      <div className="@container mb-2 flex h-8 shrink-0 items-center gap-1">
        <span className="flex h-8 shrink-0 items-center gap-2 pr-2 pl-1">
          <span className="w-[13px]" />
          <Logo source={64} shown={24} className="size-6 rounded-md shadow-xs ring-1 ring-gold/30" />
          <span className="hidden font-display text-[15px] font-semibold text-ink @min-[60rem]:inline">Playground</span>
        </span>
        <span className="flex-1" />
        <span className="hidden h-6 w-28 animate-pulse rounded-lg bg-raised @min-[40rem]:block" />
        <span className="hidden size-6 animate-pulse rounded-full bg-raised @min-[30rem]:block" />
        <span className="size-6 animate-pulse rounded-full bg-raised" />
        <span className="h-8 w-20 animate-pulse rounded-lg bg-accent/30" />
      </div>

      <div
        className={clsx(
          'flex min-h-0 flex-1',
          auto ? 'flex-row max-[783px]:flex-col' : horizontal ? (code === 'right' ? 'flex-row-reverse' : 'flex-row') : code === 'bottom' ? 'flex-col-reverse' : 'flex-col',
        )}
      >
        {/* the editor: its tabs, lines and gold status bar (a phone opens on the preview) */}
        <div
          data-pane="code"
          style={auto ? undefined : horizontal ? { width: split + '%' } : { height: split + '%' }}
          className={clsx('min-h-0 shrink-0 flex-col overflow-hidden rounded-md border border-(--ed-border) bg-(--ed-bg)', phone ? 'hidden' : 'flex', auto && 'w-[45%] max-[783px]:h-[45%] max-[783px]:w-auto max-[655px]:hidden')}
        >
          <div className="flex h-[35px] shrink-0 items-center bg-(--ed-tabs) px-3">
            <span className="flex animate-pulse items-center gap-5">
              <span className="h-2 w-16 rounded-full bg-(--ed-skeleton)" />
              <span className="h-2 w-10 rounded-full bg-(--ed-skeleton)" />
              <span className="h-2 w-14 rounded-full bg-(--ed-skeleton)" />
              <span className="h-2 w-10 rounded-full bg-(--ed-skeleton)" />
            </span>
          </div>
          <EditorLines />
          <div className="h-6 shrink-0 bg-gold" />
        </div>

        {/* the drag bar's room (as PlaygroundParts' Splitter: w-3 beside, h-4 between) */}
        {!phone && <span className={clsx('shrink-0', auto ? 'w-3 max-[783px]:h-4 max-[783px]:w-auto max-[655px]:hidden' : horizontal ? 'w-3' : 'h-4')} />}

        {/* the preview: its toolbar, and the page area */}
        <div data-pane="output" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex shrink-0 items-center gap-2 border-b border-line bg-panel px-2 py-1.5">
            <span className="h-7 w-20 animate-pulse rounded-md bg-card" />
            <span className="h-4 w-14 animate-pulse rounded-full bg-raised" />
            <span className="ml-2 flex animate-pulse gap-2">
              <span className="size-5 rounded-full bg-raised" />
              <span className="size-5 rounded-full bg-raised" />
              <span className="size-5 rounded-full bg-raised" />
            </span>
            {/* Auto-run and Reload, at the end */}
            <span className="ml-auto flex animate-pulse items-center gap-2">
              <span className="h-5 w-20 rounded-full bg-raised" />
              <span className="size-5 rounded-full bg-raised" />
            </span>
          </div>
          <div className="min-h-0 flex-1 bg-panel [background-image:radial-gradient(circle,rgb(127_127_127/0.16)_1px,transparent_1px)] [background-size:16px_16px]" />
        </div>
      </div>

      {/* a phone's Code / Preview bar (as PlaygroundParts' PhoneBar: pt-2, an h-11 button in p-1) */}
      {(phone || auto) && (
        <div data-pane="phone-bar" className={clsx('shrink-0 pt-2', auto && 'min-[656px]:hidden')}>
          <div className="h-[52px] animate-pulse rounded-2xl bg-raised" />
        </div>
      )}
    </div>
  );
}
