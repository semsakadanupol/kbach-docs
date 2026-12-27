import type { ReactNode } from 'react';
import { clsx } from '@kbach/react';
import { ChevronRightIcon } from './icons';

// The side list's parts, the same in the docs (Sidebar.tsx) and the icon browser (IconsPage.tsx):
// a group's name that opens it, and its rows on a thin line under the start of that name.

export function SideGroup({
  id,
  title,
  open,
  current = false,
  onToggle,
  children,
}: {
  id: string;
  title: string;
  open: boolean;
  /** it holds the page being read */
  current?: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={clsx(
          'group flex h-9 w-full items-center gap-3 rounded-lg px-2 text-left text-sm font-semibold transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-raised pointer-coarse:h-11',
          current ? 'text-accent' : 'text-ink',
        )}
      >
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <ChevronRightIcon className={clsx('shrink-0 text-sm text-faint transition-transform duration-200', open && 'rotate-90')} />
      </button>
      <ul id={id} hidden={!open} className="mt-1 mb-3 ml-2 border-l border-line">
        {children}
      </ul>
    </div>
  );
}

/** A row's classes: a link to a page, or a button that picks a group. */
export function sideRow(active: boolean): string {
  return clsx(
    '-ml-px flex min-h-8 w-[calc(100%+1px)] items-center justify-between gap-3 border-l-2 py-1 pr-2 pl-4 text-left text-sm leading-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold pointer-coarse:min-h-11',
    active ? 'rounded-r-lg border-gold bg-gold/12 font-semibold text-accent' : 'border-transparent text-muted hover:border-faint hover:text-ink active:border-faint active:text-ink',
  );
}
