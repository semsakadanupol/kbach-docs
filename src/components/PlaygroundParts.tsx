import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { clsx } from 'kbach-react';
import { preloadEditor } from './CodeEditor';
import type { EditorHandle, EditorStatus } from './KbachEditor';
import { useTouch } from '../lib/browser';
import { leave } from '../lib/leave';
import { useScrollLock } from '../lib/scrollLock';
import { scrollStrip } from '../lib/scrollStrip';
import { AlertIcon, CheckIcon, CloseIcon, CodeIcon, EyeIcon, PointerIcon, ResetIcon } from './icons';

// The playground's smaller pieces: file tabs, the console, the line under the code, messages, the
// drag handle between panes, the shortcut sheet and a phone's bar.

/** An open file, as a tab: its name, with a gold line under the one shown. */
export function FileTab({ active, onClick, onClose, name, title, error }: { active: boolean; onClick: () => void; onClose?: () => void; /** its path in the project */ name: string; title?: string; error?: boolean }) {
  return (
    <div role="presentation" className="group relative flex shrink-0">
      <button
        type="button"
        role="tab"
        aria-selected={active}
        onClick={onClick}
        // a middle click closes it, as in an editor
        onAuxClick={(e) => {
          if (e.button === 1 && onClose) {
            e.preventDefault();
            onClose();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'Delete' && onClose) {
            e.preventDefault();
            onClose();
          }
        }}
        aria-keyshortcuts={onClose && 'Delete'}
        data-path={name}
        title={title ?? name}
        className={clsx(
          'relative flex items-center gap-1.5 px-2.5 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold',
          onClose && 'pr-7',
          active ? 'font-medium text-ink' : 'text-muted hover:text-ink active:text-ink',
        )}
      >
        {name.slice(name.lastIndexOf('/') + 1)}
        {error && <span className="size-1.5 shrink-0 rounded-full bg-red-6" aria-label="(has an error)" />}
        <span className={clsx('absolute inset-x-2.5 bottom-0 h-0.5 rounded-full', active ? 'bg-gold' : 'bg-transparent')} />
      </button>
      {/* (for the pointer: a list of tabs may hold only tabs, so the keyboard and a screen reader
          have the Delete key on the tab) */}
      {onClose && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={onClose}
          aria-label={'Close ' + name}
          title={'Close ' + name}
          className={clsx('absolute top-1/2 right-0.5 grid size-6 -translate-y-1/2 place-items-center rounded-md text-faint transition-opacity hover:bg-raised hover:text-ink', active ? 'opacity-100' : 'opacity-0 group-hover:opacity-100')}
        >
          <CloseIcon className="text-[12px]" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

// --- console -------------------------------------------------------------------
export interface LogLine {
  level: 'log' | 'info' | 'warn' | 'error' | 'input' | 'result';
  text: string;
  line?: number | null;
  /** the project's file the line is in, when it isn't the main script */
  file?: string | null;
}

const LEVEL_STYLE: Record<LogLine['level'], string> = {
  log: 'text-[#e3ded1]',
  info: 'text-[#8fc7d9]',
  warn: 'bg-amber-6/8 text-[#e2c27f]',
  error: 'bg-red-6/10 text-[#ee9f9f]',
  input: 'text-[#a9b6bb]',
  result: 'text-[#b9d08f]',
};
const LEVEL_MARK: Partial<Record<LogLine['level'], string>> = { input: '›', result: '‹' };

/**
 * What the script logged, its errors (a click on "script.js:12" goes to the
 * line), and a prompt that runs JavaScript in the page, like a browser's
 * console: ↑ and ↓ go through what was typed before.
 */
export function ConsolePanel({
  logs,
  file,
  onClear,
  onEval,
  onJump,
}: {
  logs: LogLine[];
  file: string;
  onClear: () => void;
  onEval: (code: string) => void;
  onJump: (line: number, file: string | null) => void;
}) {
  const end = useRef<HTMLDivElement>(null);
  const touch = useTouch();
  const [input, setInput] = useState('');
  const history = useRef<string[]>([]);
  const back = useRef(-1);
  useEffect(() => {
    // (an empty console has no end to show, and finding it makes the browser lay the page out)
    if (logs.length > 0) end.current?.scrollIntoView({ block: 'nearest' });
  }, [logs]);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      history.current.push(input);
      back.current = -1;
      onEval(input);
      setInput('');
    } else if (e.key === 'ArrowUp' && history.current.length) {
      e.preventDefault();
      back.current = back.current < 0 ? history.current.length - 1 : Math.max(0, back.current - 1);
      setInput(history.current[back.current]);
    } else if (e.key === 'ArrowDown' && back.current >= 0) {
      e.preventDefault();
      back.current = back.current + 1 >= history.current.length ? -1 : back.current + 1;
      setInput(back.current < 0 ? '' : history.current[back.current]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      onClear();
    }
  };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-auto py-1 font-mono text-[12.5px] leading-5">
        {logs.length === 0 ? (
          <p className="px-4 py-3 font-sans text-sm text-[#7f9198]">Nothing logged yet. console.log() in the script shows up here, and so do its errors. Type JavaScript below to run it in the page.</p>
        ) : (
          logs.map((l, i) => (
            <div key={i} className={clsx('flex gap-2 border-b border-white/5 px-4 py-1', LEVEL_STYLE[l.level])}>
              <span className="w-2.5 shrink-0 text-[#5f7077]" aria-hidden="true">
                {LEVEL_MARK[l.level] ?? ''}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-words">{l.text}</span>
              {l.line ? (
                <button type="button" onClick={() => onJump(l.line!, l.file ?? null)} className="shrink-0 text-[#7f9198] underline-offset-2 hover:text-[#cfd6d8] hover:underline active:text-[#cfd6d8] active:underline" title="Go to this line">
                  {l.file ? l.file.split('/').pop() : file}:{l.line}
                </button>
              ) : null}
            </div>
          ))
        )}
        <div ref={end} />
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-white/5 pl-4 pr-2">
        <span className="font-mono text-[13px] text-gold" aria-hidden="true">
          ›
        </span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          aria-label="Run JavaScript in the page"
          placeholder="document.querySelectorAll('button').length"
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="h-9 min-w-0 flex-1 bg-transparent font-mono text-[12.5px] text-[#e3ded1] outline-none placeholder:text-[#5f7077]"
        />
        <button type="button" onClick={onClear} title={touch ? 'Clear' : 'Clear (Ctrl+L)'} className="rounded px-2 py-0.5 text-xs text-[#9aa8ae] hover:bg-white/10 hover:text-[#ece6d8] active:bg-white/10 active:text-[#ece6d8]">
          Clear
        </button>
      </div>
    </>
  );
}

// --- messages ------------------------------------------------------------------------
/** A short message over the playground, with an optional action ("Undo"). */
export interface Notice {
  text: string;
  kind: 'ok' | 'error';
  action?: { label: string; run: () => void };
}

/** The message, at the bottom of the panes, whichever of them shows. */
export function Toast({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-12 z-40 flex justify-center">
      <div
        role="status"
        className={clsx(
          'pointer-events-auto flex max-w-full items-center gap-1 rounded-xl py-1 pr-1 pl-4 text-sm shadow-xl shadow-black/20 motion-safe:animate-[kbd-fade-up_200ms_cubic-bezier(0.22,1,0.36,1)]',
          notice.kind === 'error' ? 'bg-red-8 text-white' : 'bg-ink text-page',
        )}
      >
        <span className="min-w-0 py-1.5 text-pretty">{notice.text}</span>
        {notice.action && (
          <button type="button" onClick={notice.action.run} className="ml-1 min-h-9 shrink-0 rounded-lg px-3 font-semibold underline decoration-current/40 underline-offset-4 hover:decoration-current active:opacity-80 pointer-coarse:min-h-11">
            {notice.action.label}
          </button>
        )}
        <button type="button" onClick={onClose} aria-label="Close the message" className="grid size-9 shrink-0 place-items-center rounded-lg opacity-70 hover:opacity-100 active:opacity-100 pointer-coarse:size-11">
          <CloseIcon className="text-sm" />
        </button>
      </div>
    </div>
  );
}

// --- the line under the code -------------------------------------------------------------
/** Under the code: what's wrong with it, and the two things done with a file most, Copy and Format. */
export function StatusBar({
  status,
  note,
  onProblems,
  onStopped,
  onFormat,
  onCopy,
  fixes = 0,
  onFixAll,
}: {
  status: EditorStatus | null;
  /** about a file that can't be typed in: "Made by Kbach, read-only" */
  note: string;
  onProblems: () => void;
  /** the code reads fine but stopped when it ran: shows that error */
  onStopped?: () => void;
  /** Tailwind CSS classes in the code that have a Kbach name: one click replaces them all */
  fixes?: number;
  onFixAll?: () => void;
  /** none for a read-only file */
  onFormat?: () => void;
  onCopy?: () => void;
}) {
  const touch = useTouch();
  const problems = status ? status.errors + status.warnings : 0;
  const button = clsx('min-h-8 shrink-0 rounded-md px-2 transition-colors hover:bg-raised hover:text-ink active:bg-raised active:text-ink pointer-coarse:min-h-11');
  return (
    <div className="flex h-9 shrink-0 items-center gap-1 border-t border-line bg-page px-2 text-[13px] text-muted pointer-coarse:h-11">
      {note ? (
        <span className="min-w-0 truncate px-2">{note}</span>
      ) : problems > 0 ? (
        <button type="button" onClick={onProblems} title="Show what’s wrong" className={clsx(button, 'flex items-center gap-1.5 font-medium', status!.errors ? 'text-red-7 dark:text-red-4' : 'text-amber-8 dark:text-amber-4')}>
          <AlertIcon /> {problems === 1 ? '1 problem' : problems + ' problems'}
        </button>
      ) : onStopped ? (
        <button type="button" onClick={onStopped} title="Show the error" className={clsx(button, 'flex items-center gap-1.5 font-medium text-red-7 dark:text-red-4')}>
          <AlertIcon /> Stopped with an error
        </button>
      ) : (
        <span className="flex items-center gap-1.5 px-2">
          <CheckIcon className="text-emerald-7 dark:text-emerald-4" /> No problems
        </span>
      )}
      {fixes > 0 && onFixAll && (
        <button type="button" onClick={onFixAll} title="Replace each Tailwind CSS class with its Kbach name" className="min-h-7 shrink-0 rounded-md bg-accent px-2.5 font-medium text-accent-ink hover:opacity-90 active:opacity-90 pointer-coarse:min-h-9">
          Fix {fixes === 1 ? '1 class' : 'all ' + fixes}
        </button>
      )}
      <span className="flex-1" />
      {status && (
        <span className="px-2 whitespace-nowrap text-faint tabular-nums @max-[34rem]:hidden" aria-live="off">
          Ln {status.line}, Col {status.col}
          {status.selected > 0 && ` (${status.selected} selected)`}
        </span>
      )}
      {onCopy && (
        <button type="button" onClick={onCopy} aria-label="Copy code" className={button}>
          Copy
        </button>
      )}
      {onFormat && (
        <button type="button" onClick={onFormat} title={'Lay the code out neatly, and sort the classes' + (touch ? '' : ' (Shift+Alt+F)')} className={button}>
          Format
        </button>
      )}
    </div>
  );
}

// --- a drag handle between two panes ---------------------------------------------------
/**
 * Drag (or focus it and use the arrow keys) to resize. `vertical` is a bar
 * between side-by-side panes. `onMove` gets the pointer's distance moved
 * since the drag began, in pixels.
 */
export function Splitter({
  vertical,
  label,
  value,
  onStart,
  onMove,
  onEnd,
  onStep,
  apart,
  className,
}: {
  vertical: boolean;
  label: string;
  value: number;
  onStart: () => void;
  onMove: (delta: number) => void;
  onEnd: () => void;
  onStep: (dir: 1 | -1) => void;
  /** (between panes one above the other) in a strip of its own, not over the panes' edges: a scrollbar or a list is right there */
  apart?: boolean;
  className?: string;
}) {
  const start = useRef(0);
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = vertical ? e.clientX : e.clientY;
    onStart();
    document.documentElement.style.cursor = vertical ? 'col-resize' : 'row-resize';
    document.documentElement.style.userSelect = 'none';
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    onMove((vertical ? e.clientX : e.clientY) - start.current);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    document.documentElement.style.cursor = '';
    document.documentElement.style.userSelect = '';
    onEnd();
  };
  return (
    <div
      role="separator"
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      aria-label={label}
      aria-valuenow={Math.round(value)}
      tabIndex={0}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={(e) => {
        const dir = (vertical ? { ArrowLeft: -1, ArrowRight: 1 } : { ArrowUp: -1, ArrowDown: 1 })[e.key as 'ArrowUp'] as 1 | -1 | undefined;
        if (dir) {
          e.preventDefault();
          onStep(dir);
        }
      }}
      className={clsx(
        'group relative z-20 flex shrink-0 touch-none items-stretch justify-center outline-none',
        // (narrow for a mouse: the code's own scrollbar is right beside it)
        vertical ? '-mx-[3px] w-[7px] cursor-col-resize pointer-coarse:-mx-2 pointer-coarse:w-[17px]' : apart ? 'h-2.5 cursor-row-resize border-y border-line bg-page pointer-coarse:h-6' : '-my-2 h-4 cursor-row-resize pointer-coarse:-my-3 pointer-coarse:h-6',
        className,
      )}
    >
      {/* the line between the panes; wider, and gold, under the pointer */}
      {!apart && <span className={clsx('bg-line transition-[background-color,box-shadow] group-hover:bg-gold group-hover:shadow-[0_0_0_1px_#c7a25d] group-focus-visible:bg-gold group-focus-visible:shadow-[0_0_0_1px_#c7a25d] group-active:bg-gold', vertical ? 'w-px' : 'my-auto h-px w-full')} />}
      {/* (a finger gets something to take hold of) */}
      {!vertical && <span className={clsx('absolute top-1/2 left-1/2 h-1 w-10 -translate-1/2 rounded-full bg-faint transition-colors group-hover:bg-gold group-focus-visible:bg-gold group-active:bg-gold', !apart && 'hidden pointer-coarse:block')} />}
    </div>
  );
}

// --- keyboard shortcuts --------------------------------------------------------------
const SHORTCUTS: [string, string][] = [
  ['Ctrl+Shift+P, F1', 'The menu: everything you can do'],
  ['Ctrl+P', 'Go to a file'],
  ['Ctrl+Space', 'Suggest classes, tags, names and imports'],
  ['Ctrl+Shift+Space', 'Show the parameters of the call'],
  ['F12, Ctrl+click', 'Go to the definition'],
  ['F2', 'Rename everywhere in the file'],
  ['Tab', 'Expand an Emmet abbreviation (ul>li*3), else indent'],
  ['Ctrl+Shift+A', 'Wrap the selection in an Emmet abbreviation'],
  ['Shift+Alt+F', 'Format, and sort the classes'],
  ['Ctrl+Enter, Ctrl+S', 'Run the page again'],
  ['Ctrl+F', 'Find and replace'],
  ['Ctrl+G', 'Go to line'],
  ['Ctrl+D', 'Select the next match too'],
  ['Ctrl+Shift+L', 'Select every match'],
  ['Alt+click, Ctrl+Alt+↑ / ↓', 'Add a cursor'],
  ['Alt+↑ / Alt+↓', 'Move the line'],
  ['Shift+Alt+↑ / ↓', 'Copy the line'],
  ['Ctrl+Shift+K', 'Delete the line'],
  ['Ctrl+/', 'Comment or uncomment'],
  ['Ctrl+[ / Ctrl+]', 'Indent less / more'],
  ['Ctrl+Shift+[ / ]', 'Fold / unfold'],
  ['Ctrl+I', 'Select the enclosing tag or block'],
  ['Ctrl+Z / Ctrl+Shift+Z', 'Undo / redo'],
];

/** What a ConfirmDialog asks, and what its main button does. */
export interface Confirm {
  title: string;
  text: string;
  ok: string;
  run: () => void;
  /** no "you can undo it right after" line: what it does has no Undo (leaving the playground) */
  noUndo?: boolean;
}

/**
 * Asks before the editor's code is replaced (another example, the other kind of page, a blank
 * page), only when there's something to lose. Esc, the backdrop and "Keep editing" keep the code.
 * The focus starts there, so Enter doesn't replace it by accident.
 */
export function ConfirmDialog({ ask, onClose }: { ask: Confirm; onClose: () => void }) {
  const cancel = useRef<HTMLButtonElement>(null);
  useScrollLock(true);
  useEffect(() => {
    cancel.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return (
    <div ref={leave} className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="alertdialog" aria-modal="true" aria-labelledby="kb-confirm-title" aria-describedby="kb-confirm-text">
      <div className="absolute inset-0 bg-scrim/60 backdrop-blur-sm motion-safe:animate-[kbd-fade_200ms_ease-out]" onClick={onClose} />
      {/* a heads-up, not a threat: the Warning callout's amber and icon, plain words, a note that
          Undo is there, and a plain main button, not a red one */}
      <div data-leave="pop" className="relative w-full max-w-[26rem] overflow-hidden rounded-2xl border border-line bg-page shadow-2xl motion-safe:animate-[kbd-fade-up_260ms_cubic-bezier(0.22,1,0.36,1)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(70%_100%_at_0%_0%,rgb(217_119_6/0.13),transparent)] dark:bg-[radial-gradient(70%_100%_at_0%_0%,rgb(251_191_36/0.10),transparent)]" aria-hidden="true" />
        <div className="relative p-5 sm:p-6">
          <span className="grid size-10 place-items-center rounded-xl bg-amber-6/12 text-[19px] text-amber-8 ring-1 ring-amber-6/20 dark:text-amber-4" aria-hidden="true">
            <AlertIcon />
          </span>
          <h2 id="kb-confirm-title" className="mt-4 font-display text-xl leading-7 font-semibold text-ink">
            {ask.title}
          </h2>
          <p id="kb-confirm-text" className="mt-2 text-[15px] leading-6 text-muted">
            {ask.text}
          </p>
          {!ask.noUndo && (
            <p className="mt-3 flex items-center gap-1.5 text-[13px] text-faint">
              <ResetIcon className="shrink-0 text-[14px]" />
              Changed your mind? You can undo it right after.
            </p>
          )}
        </div>
        <div className="relative flex flex-col-reverse gap-2 border-t border-line bg-panel px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6">
          <button
            ref={cancel}
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-card px-4 py-2 text-center text-sm font-medium text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-gold active:bg-raised pointer-coarse:py-2.5"
          >
            Keep editing
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              ask.run();
            }}
            className="rounded-lg bg-ink px-4 py-2 text-center text-sm font-semibold text-page transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold active:opacity-90 pointer-coarse:py-2.5"
          >
            {ask.ok}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ShortcutSheet({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const sheet = useCallback((el: HTMLDivElement | null) => {
    box.current = el;
    return leave(el);
  }, []);
  useEffect(() => {
    box.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [onClose]);
  return (
    <div
      ref={sheet}
      data-leave="menu"
      role="dialog"
      aria-label="Keyboard shortcuts"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          onClose();
        }
      }}
      className="motion-safe:animate-[kbd-fade-up_160ms_cubic-bezier(0.22,1,0.36,1)] fixed top-[3.75rem] right-4 z-[60] max-h-[min(40rem,calc(100dvh-5rem))] w-[min(27rem,calc(100%-2rem))] overflow-auto rounded-2xl border border-line bg-card p-5 text-ink shadow-2xl shadow-black/20 outline-none"
    >
      <h2 className="mb-3 text-base font-semibold">Keyboard shortcuts</h2>
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-[13px]">
        {SHORTCUTS.map(([keys, what]) => (
          <div key={keys} className="contents">
            <dt className="font-mono text-[12px] whitespace-nowrap text-accent">{keys}</dt>
            <dd className="m-0 text-muted">{what}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-[12.5px] text-faint">On a Mac, Cmd for Ctrl and Option for Alt.</p>
    </div>
  );
}

/** Where the code sits; the preview takes the other side. */
export type PaneLayout = 'left' | 'right' | 'top' | 'bottom';
/**
 * Keys a phone keyboard keeps out of reach, for HTML, JSX and classes. The first eight fit beside
 * Tab on a 360px phone; the rest are a swipe away.
 */
const PHONE_KEYS = ['<', '>', '/', '[', ']', '|', ':', '"', '=', '-', '{', '}', '(', ')', '.', '\\'];

/** What fills a phone's screen. */
export type PhoneView = 'result' | 'code' | 'edit';

/**
 * The playground on a phone: Result, Code or Inspect fill the screen, picked here. While the code
 * shows, a row of keys the keyboard hides (Tab expands Emmet). The keys keep the editor's focus
 * (pointerdown is cancelled), so the keyboard stays up.
 */
export function PhoneBar({
  view,
  onView,
  problems,
  errors,
  editor,
  typing,
}: {
  view: PhoneView;
  onView: (v: PhoneView) => void;
  /** unknown classes and config errors, on the Code button */
  problems: number;
  /** console errors, on the Result button */
  errors: number;
  /** the editor the keys type into, or null to hide them */
  editor: (() => EditorHandle | null | undefined) | null;
  /** the phone's keyboard is up: the keys alone, and the bar's room for the code */
  typing: boolean;
}) {
  const keep = (e: ReactPointerEvent | ReactMouseEvent) => e.preventDefault();
  const key = clsx('h-10 min-w-8 shrink-0 rounded-lg bg-card px-2 font-mono text-[15px] text-ink shadow-xs ring-1 ring-line active:bg-raised');
  const badge = (n: number, danger: boolean) =>
    n > 0 && <span className={clsx('absolute top-0.5 left-[calc(50%+0.5rem)] min-w-4 rounded-full px-1 text-center font-mono text-[10px] leading-4', danger ? 'bg-red-6 text-white' : 'bg-amber-4 text-amber-12')}>{n}</span>;
  return (
    // (the safe area is the phone's own strip at the bottom: behind the keyboard while that's up)
    <div className={clsx('shrink-0 border-t border-line bg-page px-2 pt-1.5', typing ? 'pb-1.5' : 'pb-[max(0.375rem,env(safe-area-inset-bottom))]')}>
      {editor && (
        // (as wide and as tall as the bar, so a swipe can start anywhere in it, a slanted one too;
        // a press between two keys leaves the editor its focus)
        <div ref={scrollStrip} role="toolbar" aria-label="Keys" onMouseDown={keep} className={clsx('-mx-2 -mt-1.5 flex touch-pan-x gap-1 overflow-x-auto overscroll-x-contain px-2 pt-2 [scrollbar-width:none]', typing ? '-mb-1.5 pb-2' : 'pb-2')}>
          <button type="button" onPointerDown={keep} onMouseDown={keep} onClick={() => editor()?.tab()} className={clsx(key, 'font-sans text-[13px] font-semibold')} aria-label="Tab (expands Emmet)">
            Tab
          </button>
          <button type="button" onPointerDown={keep} onMouseDown={keep} onClick={() => editor()?.undo()} className={clsx(key, 'grid place-items-center')} aria-label="Undo">
            <ResetIcon />
          </button>
          {PHONE_KEYS.map((k) => (
            <button key={k} type="button" onPointerDown={keep} onMouseDown={keep} onClick={() => editor()?.insert(k)} className={key} aria-label={'Type ' + k}>
              {k}
            </button>
          ))}
        </div>
      )}
      <nav aria-label="Playground view" className={clsx('grid-cols-3 gap-1', typing && editor ? 'hidden' : 'grid')}>
        {(['result', 'code', 'edit'] as const).map((v) => {
          const Icon = v === 'result' ? EyeIcon : v === 'code' ? CodeIcon : PointerIcon;
          return (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onPointerDown={v === 'code' ? preloadEditor : undefined}
              onClick={() => onView(v)}
              className={clsx('relative flex h-[52px] flex-col items-center justify-center gap-1 rounded-xl text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold', view === v ? 'bg-raised text-accent' : 'text-muted active:bg-raised/60')}
            >
              <span className="relative text-lg">
                <Icon />
              </span>
              {v === 'result' ? 'Result' : v === 'code' ? 'Code' : 'Inspect'}
              {v === 'result' ? badge(errors, true) : v === 'code' ? badge(problems, false) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
