import { useEffect, useMemo, useRef, useState } from 'react';
import { clsx } from '@kbach/react';
import type { DocPage } from '../lib/docs';
import type { Heading } from '../markdown/parse';
import { leave } from '../lib/leave';
import { onHashLinkClick } from '../lib/location';
import { useActiveTab } from '../lib/tabs';
import { ChevronDownIcon, ListIcon, MenuIcon } from './icons';
import { useOpenMenu } from './site/Shell';

/** The page's title, for what comes before the first heading, its headings (its shown tab's too), and the one being read. */
function useReading(page: DocPage): { headings: Heading[]; active: string | null } {
  const [active, setActive] = useState<string | null>(null);
  const tab = useActiveTab(page.tabs.map((t) => t.id));
  const headings = useMemo(() => {
    const own = page.headings.filter((h) => !h.tab || h.tab === tab);
    // (id="top": the title in DocPageView.tsx)
    return own.length ? [{ level: 2 as const, id: 'top', text: page.title }, ...own] : own;
  }, [page, tab]);

  useEffect(() => {
    if (!headings.length) return;
    const onScroll = () => {
      // The section being read is the last heading at or above its landing line: a little below
      // where a link scrolls it to (its scroll-margin), so clicking a link always marks that link.
      let current = headings[0].id;
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (el && el.getBoundingClientRect().top <= parseFloat(getComputedStyle(el).scrollMarginTop) + 24) current = h.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = headings[headings.length - 1].id;
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [headings, page]);

  return { headings, active };
}

function TocList({ headings, active, onPick }: { headings: Heading[]; active: string | null; onPick?: () => void }) {
  return (
    <ul className="border-l border-line">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={'#' + h.id}
            onClick={(e) => {
              onHashLinkClick(e);
              onPick?.();
            }}
            aria-current={active === h.id ? 'location' : undefined}
            className={clsx(
              '-ml-px flex items-center border-l py-1.5 pr-2 leading-5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold pointer-coarse:min-h-11',
              h.level === 3 ? 'pl-7' : 'pl-4',
              active === h.id ? 'border-gold font-medium text-accent' : 'border-transparent text-muted hover:text-ink active:text-ink',
            )}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** "On this page", beside the text from xl, with the section being read marked in gold. */
export function Toc({ page }: { page: DocPage }) {
  const { headings, active } = useReading(page);
  if (!headings.length) return null;
  return (
    <nav aria-label="On this page" className="text-[13px]">
      <p className="mb-3 font-semibold text-ink">On this page</p>
      <TocList headings={headings} active={active} />
      {/* no "Back to top" link here: docs pages have the floating button on every screen */}
    </nav>
  );
}

/**
 * Under the header below xl, where there's no room beside the text: the section being read, which
 * opens the list of them, and on a tablet the button for the page list (a phone's is in the
 * header, a small laptop has the sidebar). Its height is part of --bar (DocsLayout).
 */
export function PageBar({ page }: { page: DocPage }) {
  const { headings, active } = useReading(page);
  const openMenu = useOpenMenu();
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const reading = headings.find((h) => h.id === active) ?? headings[0];
  return (
    <div ref={bar} data-page-bar="" className="sticky top-14 z-20 -mx-4 flex h-11 items-center gap-1 border-b border-line bg-page/90 px-2 text-[13px] backdrop-blur-md sm:-mx-6 sm:px-4 lg:mx-0 lg:px-0 xl:hidden">
      <button
        type="button"
        onClick={openMenu}
        className="hidden h-9 shrink-0 items-center gap-2 rounded-lg px-2 font-medium text-ink transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-gold active:bg-raised sm:flex lg:hidden pointer-coarse:h-11"
      >
        <MenuIcon className="text-base text-muted" />
        All pages
      </button>
      {reading && (
        <>
          <span className="hidden h-5 w-px shrink-0 bg-line sm:block lg:hidden" aria-hidden="true" />
          <button
            ref={button}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="on-this-page"
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold active:bg-raised pointer-coarse:h-11"
          >
            <ListIcon className="shrink-0 text-base text-muted" />
            <span className="shrink-0 text-muted">On this page</span>
            <span className="min-w-0 flex-1 truncate font-medium text-ink">{reading.text}</span>
            <ChevronDownIcon className={clsx('shrink-0 text-sm text-faint transition-transform duration-200', open && 'rotate-180')} />
          </button>
        </>
      )}
      {open && (
        <nav
          ref={leave}
          data-leave="menu"
          id="on-this-page"
          aria-label="On this page"
          className="motion-safe:animate-[kbd-fade-up_160ms_cubic-bezier(0.22,1,0.36,1)] absolute inset-x-2 top-full mt-1.5 max-h-[min(70dvh,30rem)] overflow-y-auto overscroll-contain rounded-xl border border-line bg-card p-3 text-sm shadow-xl sm:inset-x-4 lg:inset-x-0"
        >
          <TocList headings={headings} active={active} onPick={() => setOpen(false)} />
        </nav>
      )}
    </div>
  );
}
