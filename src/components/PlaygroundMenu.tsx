'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clsx } from '@kbach/react';
import { useTouch } from '../lib/browser';
import { leave } from '../lib/leave';
import { useScrollLock } from '../lib/scrollLock';
import { SearchIcon } from './icons';

// The playground's one menu: everything it can do, in plain words, in groups, with a search box.
// The header's Menu button opens it, and Ctrl+Shift+P or F1; Ctrl+P opens it on the files alone.
// The screen itself only has the few buttons used all the time, so nothing is only a small icon.

export interface MenuItem {
  id: string;
  label: string;
  /** the heading it's under */
  group: string;
  /** a short note, on the right */
  hint?: string;
  /** its shortcut, shown as keys (not on a touch screen) */
  keys?: string;
  icon?: ReactNode;
  /** other words people search for it by */
  also?: string;
  run: () => void;
}

export function PlaygroundMenu({
  start,
  commands,
  files,
  onClose,
}: {
  /** all of it, or only the files (Ctrl+P) */
  start: 'all' | 'files';
  /** the lists, made once as it opens (the names say what each would do now) */
  commands: () => MenuItem[];
  files: () => MenuItem[];
  onClose: () => void;
}) {
  const [lists] = useState(() => ({ commands: commands(), files: files() }));
  const [query, setQuery] = useState('');
  const [at, setAt] = useState(0);
  const touch = useTouch();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  // every typed word must match, in any order; the files join in once something is typed
  const shown = useMemo(
    () => (start === 'files' ? lists.files : words.length ? [...lists.commands, ...lists.files] : lists.commands).filter((c) => words.every((w) => [c.label, c.group, c.hint, c.also].join(' ').toLowerCase().includes(w))),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- words come from query
    [start, lists, query],
  );

  // (on a touch screen the box waits for a tap: a keyboard would cover half the menu)
  useEffect(() => (window.matchMedia('(pointer: coarse)').matches ? box.current : input.current)?.focus(), []);
  useScrollLock(true);
  useEffect(() => {
    // the first one shows its group's heading too
    if (at === 0) list.current?.scrollTo({ top: 0 });
    else list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [at]);

  const run = (item: MenuItem | undefined) => {
    if (!item) return;
    onClose();
    // after the menu is gone, so what it does can move the focus
    requestAnimationFrame(() => item.run());
  };

  return (
    <div ref={leave} className="fixed inset-0 z-[70]" role="presentation">
      <div className="absolute inset-0 bg-scrim/50 motion-safe:animate-[kbd-fade_160ms_ease-out] sm:bg-transparent" onClick={onClose} />
      <div
        ref={box}
        role="dialog"
        tabIndex={-1}
        data-leave="sheet"
        aria-label={start === 'files' ? 'Go to a file' : 'Menu'}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setAt((i) => Math.min(shown.length - 1, i + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setAt((i) => Math.max(0, i - 1));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            run(shown[at]);
          }
        }}
        className="absolute inset-x-0 bottom-0 flex max-h-[82dvh] flex-col overflow-hidden rounded-t-2xl border border-line bg-card pb-[env(safe-area-inset-bottom)] text-ink shadow-2xl shadow-black/20 outline-none motion-safe:animate-[kbd-fade-up_200ms_cubic-bezier(0.22,1,0.36,1)] sm:inset-x-auto sm:top-[3.75rem] sm:right-4 sm:bottom-auto sm:max-h-[min(40rem,calc(100dvh-5rem))] sm:w-[23rem] sm:rounded-2xl"
      >
        <label className="m-2 flex h-11 shrink-0 items-center gap-2.5 rounded-xl border border-line bg-page px-3 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/20">
          <SearchIcon className="shrink-0 text-faint" />
          <input
            ref={input}
            value={query}
            role="combobox"
            aria-expanded="true"
            aria-controls="playground-menu-list"
            aria-activedescendant={shown[at] ? 'menu-' + shown[at].id : undefined}
            aria-label={start === 'files' ? 'Search the files' : 'Search the menu'}
            placeholder={start === 'files' ? 'Search the files' : 'What do you want to do?'}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => {
              setQuery(e.target.value);
              setAt(0);
            }}
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
          />
        </label>
        <ul ref={list} id="playground-menu-list" role="listbox" aria-label={start === 'files' ? 'Files' : 'What you can do'} className="min-h-0 overflow-y-auto overscroll-contain px-2 pb-2">
          {shown.length === 0 && (
            <li role="presentation" className="px-3 py-4 text-sm text-muted">
              Nothing by that name. Try another word.
            </li>
          )}
          {shown.map((c, i) => (
            <li key={c.id} role="presentation">
              {c.group !== shown[i - 1]?.group && (
                <p aria-hidden="true" className={clsx('px-3 pb-1 text-[12px] font-medium text-faint', i === 0 ? 'pt-1' : 'mt-2 border-t border-line pt-3')}>
                  {c.group}
                </p>
              )}
              <div
                id={'menu-' + c.id}
                role="option"
                aria-selected={i === at}
                onMouseMove={() => setAt(i)}
                onClick={() => run(c)}
                className={clsx('flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-3 py-1.5 text-sm pointer-coarse:min-h-11', i === at && 'bg-raised')}
              >
                {c.icon && <span className="grid w-5 shrink-0 place-items-center">{c.icon}</span>}
                <span className="min-w-0 flex-1">{c.label}</span>
                {c.hint && <span className="shrink-0 text-[12.5px] text-muted">{c.hint}</span>}
                {c.keys && !touch && <kbd className="shrink-0 font-mono text-[11px] text-muted">{c.keys}</kbd>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
