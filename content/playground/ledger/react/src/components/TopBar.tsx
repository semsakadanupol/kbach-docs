import { Icon } from '@kbach/icons/react';

/**
 * The greeting, the search and the account, at the top as the page scrolls, in one row at any width: the
 * search gives up its room first, and on a phone, where it's hidden, the greeting wraps instead.
 * onMenu opens the drawer.
 */
export function TopBar({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-canvas px-5 pt-safe-offset-4 pb-4 sm:px-8">
      <button onClick={onMenu} aria-label="Menu" className="icon-btn -ml-2 shrink-0 lg:hidden">
        <Icon name="menu" className="size-5" />
      </button>
      <div className="mr-auto max-md:min-w-0">
        <p className="text-sm text-muted">Thursday, December 24</p>
        <h1 className="text-xl font-semibold tracking-tight text-balance max-[380px]:text-lg sm:text-3xl md:whitespace-nowrap">
          Good morning, Sam
        </h1>
      </div>
      <label className="hidden h-10 w-72 min-w-44 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm text-muted transition focus-within:(border-brand ring-4 ring-brand/15) md:flex">
        <Icon name="search" className="size-4" />
        <input
          placeholder="Search payments, clients…"
          className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-muted"
        />
        <kbd className="rounded-md border border-line px-1.5 font-mono text-[11px]">⌘K</kbd>
      </label>
      <button
        aria-label="Notifications"
        className="group icon-btn relative shrink-0 border border-line bg-surface"
      >
        <Icon name="bell" animate="wiggle" trigger="group-hover" className="size-[18px]" />
        <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-5 ring-2 ring-surface" />
      </button>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-amber-3 to-rose-5 text-sm font-semibold text-white">
        SK
      </span>
    </header>
  );
}
