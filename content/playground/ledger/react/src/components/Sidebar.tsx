import { useEffect } from 'react';
import { clsx } from '@kbach/react';
import { Icon, type IconName } from '@kbach/icons/react';

const NAV: { label: string; icon: IconName; count?: number }[] = [
  { label: 'Overview', icon: 'home' },
  { label: 'Analytics', icon: 'chart-bar' },
  { label: 'Cards', icon: 'credit-card' },
  { label: 'Clients', icon: 'users', count: 3 },
  { label: 'Settings', icon: 'settings' },
];

/**
 * The menu on the left: always there on a wide screen, a drawer on a narrow one (open). The drawer
 * closes with its ✕, Escape, a tap beside it, or a link picked. While it's open the page behind
 * doesn't scroll (a wheel or a finger on the backdrop would move it), and a long menu scrolls by
 * itself without moving the page (overscroll-contain). It runs the screen's full height, so it
 * keeps clear of a notch and a home bar (the safe classes).
 */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    const page = document.documentElement;
    page.style.overflow = 'hidden';
    return () => {
      removeEventListener('keydown', onKey);
      page.style.overflow = '';
    };
  }, [open, onClose]);
  return (
    <>
      {/* the drawer's backdrop, narrow screens only */}
      <div
        onClick={onClose}
        className={clsx(
          'fixed inset-0 z-30 bg-black/40 backdrop-blur-sm transition lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-40 flex w-[calc(16rem+env(safe-area-inset-left))] flex-col overflow-y-auto overscroll-contain border-r border-line bg-surface pt-safe-or-4 pr-4 pb-safe-or-4 pl-safe-or-4 transition-transform duration-300 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <span className="grid size-8 place-items-center rounded-xl bg-brand font-mono text-sm font-bold text-white dark:text-black">
            L
          </span>
          <span className="text-[17px] font-semibold tracking-tight">Ledger</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="icon-btn -mr-2 ml-auto lg:hidden"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        <nav className="mt-8 space-y-1">
          {NAV.map((item, i) => (
            <a
              key={item.label}
              href="#"
              onClick={onClose}
              aria-current={i === 0 ? 'page' : undefined}
              className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition hover:(bg-raised text-ink) aria-[current=page]:(bg-raised text-ink) pointer-coarse:py-3"
            >
              <Icon name={item.icon} className="size-[18px] group-aria-[current=page]:text-brand" />
              {item.label}
              {item.count && (
                <span className="ml-auto rounded-full bg-brand/15 px-2 text-xs font-semibold text-brand">
                  {item.count}
                </span>
              )}
            </a>
          ))}
        </nav>

        {/* the upgrade card, at the bottom: dark on a light page, a brand tint on a dark one */}
        <div className="relative mt-auto overflow-hidden rounded-2xl bg-ink p-5 text-canvas dark:(bg-brand/10 text-ink ring-1 ring-brand/25 ring-inset)">
          <div className="absolute -top-10 -right-10 size-32 rounded-full bg-brand/40 blur-2xl dark:bg-brand/25" />
          <p className="relative text-sm font-semibold">Ledger Pro</p>
          <p className="relative mt-1 text-xs leading-relaxed opacity-70">
            Forecasts, tax reports and unlimited cards.
          </p>
          <button className="relative mt-4 w-full rounded-xl bg-brand py-2 text-center text-sm font-semibold text-white transition hover:opacity-90 active:scale-95 pointer-coarse:py-3 dark:text-black">
            Upgrade
          </button>
        </div>
      </aside>
    </>
  );
}
