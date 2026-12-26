import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import { PEOPLE } from '../lib/board';
import type { Board } from '../hooks/useBoard';
import { AvatarStack } from './AvatarStack';
import { LabelPill } from './LabelPill';

/**
 * The board's head: its name, the views, who's on it, and the label filter. On a finger
 * (pointer-coarse:) every button is 44px tall; the labels, in a row, grow their hit area up and
 * down only, so neighbors don't take each other's taps.
 */
export function Toolbar({ board }: { board: Board }) {
  return (
    <header className="space-y-4 px-6 pt-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-indigo-5 to-fuchsia-5 text-lg text-white shadow-lg shadow-indigo-5/30">
            <Icon name="sparkles" animate="sparkle" className="size-5" />
          </span>
          <div>
            <p className="text-xs text-muted">Aurora · Q1</p>
            <h1 className="text-xl font-bold tracking-tight">Launch board</h1>
          </div>
        </div>
        <nav className="flex rounded-xl bg-lane p-1 text-sm">
          {['Board', 'List', 'Timeline'].map((v, i) => (
            <a
              key={v}
              href="#"
              aria-current={i === 0 ? 'page' : undefined}
              className="rounded-lg px-3 py-1 font-medium text-muted transition aria-[current=page]:(bg-sheet text-ink shadow-sm) pointer-coarse:py-3"
            >
              {v}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <AvatarStack people={PEOPLE} size="md" />
          <button className="h-9 rounded-xl bg-ink px-4 text-sm font-semibold text-paper transition hover:opacity-85 active:scale-95 pointer-coarse:h-11">
            Share
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
        <span className="mr-1 text-xs font-medium text-muted">Filter</span>
        {board.labels.map((l) => (
          <button
            key={l}
            onClick={() => board.toggleFilter(l)}
            aria-pressed={board.filter === l}
            className={clsx(
              'relative rounded-full ring-2 ring-transparent transition after:absolute after:inset-x-0 after:-inset-y-2.5 hover:scale-105 aria-pressed:ring-accent',
              board.filter && board.filter !== l && 'opacity-40',
            )}
          >
            <LabelPill label={l} className="px-2.5 py-1" />
          </button>
        ))}
        {board.filter && (
          <button
            onClick={() => board.toggleFilter(board.filter!)}
            className="tool-btn h-7 animate-fade-in text-xs"
          >
            Clear
          </button>
        )}
      </div>
    </header>
  );
}
