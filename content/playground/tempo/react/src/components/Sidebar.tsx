import { useEffect } from 'react';
import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Art } from '../lib/tracks';
import { Cover } from './Cover';

const LIBRARY: { name: string; by: string; art: Art }[] = [
  { name: 'Late Night Drive', by: 'Tempo', art: 'neon' },
  { name: 'Sunday Slow', by: 'You', art: 'sunset' },
  { name: 'Deep Focus', by: 'Tempo', art: 'forest' },
  { name: 'Swim Season', by: 'Mira', art: 'ocean' },
  { name: 'Golden Hour', by: 'You', art: 'citrus' },
];

/**
 * The library on the left: always there on a wide screen, a drawer on a narrow one (open). The
 * drawer closes with its ✕, Escape, a tap beside it, or a playlist picked; closed, it's invisible,
 * so Tab skips it. The open playlist is marked.
 */
export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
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
          'fixed inset-y-0 left-0 z-40 flex w-[calc(18rem+env(safe-area-inset-left))] flex-col gap-2 bg-stage pt-safe-or-2 pr-2 pb-safe-or-2 pl-safe-or-2 transition-all duration-300 ease-out lg:static lg:translate-x-0 lg:py-2',
          open ? 'translate-x-0' : '-translate-x-full max-lg:invisible',
        )}
      >
        <div className="flex h-11 shrink-0 items-center justify-between pl-3 lg:hidden">
          <p className="text-lg font-extrabold tracking-tight">Tempo</p>
          <button onClick={onClose} aria-label="Close menu" className="ctrl-btn">
            <Icon name="close" className="size-5" />
          </button>
        </div>
        <nav className="rounded-2xl bg-deck p-3 text-[15px] font-semibold">
          <a
            href="#"
            onClick={onClose}
            className="flex items-center gap-4 rounded-lg px-3 py-2.5 pointer-coarse:py-3 text-ink"
          >
            <Icon name="home" className="size-5" /> Home
          </a>
          <a
            href="#"
            onClick={onClose}
            className="flex items-center gap-4 rounded-lg px-3 py-2.5 pointer-coarse:py-3 text-faint transition hover:text-ink"
          >
            <Icon name="search" className="size-5" /> Search
          </a>
        </nav>
        <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-deck p-3">
          <div className="flex items-center justify-between px-3 py-2">
            <p className="font-semibold text-faint">Your library</p>
            <button aria-label="New playlist" className="ctrl-btn -mr-2">
              <Icon name="plus" className="size-5" />
            </button>
          </div>
          <ul className="mt-1">
            {LIBRARY.map((p, i) => (
              <li key={p.name}>
                <a
                  href="#"
                  onClick={onClose}
                  className={clsx(
                    'flex items-center gap-3 rounded-xl p-2 transition hover:bg-ink/5',
                    i === 0 && 'bg-ink/5',
                  )}
                >
                  <Cover art={p.art} className="size-12 rounded-md" />
                  <span className="min-w-0">
                    <span className={clsx('block truncate font-medium', i === 0 && 'text-pulse')}>
                      {p.name}
                    </span>
                    <span className="block truncate text-sm text-faint">Playlist · {p.by}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </>
  );
}
