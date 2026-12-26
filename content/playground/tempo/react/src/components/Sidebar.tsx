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

/** The library on the left, wide screens only. The open playlist is marked. */
export function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-2 p-2 lg:flex">
      <nav className="rounded-2xl bg-deck p-3 text-[15px] font-semibold">
        <a href="#" className="flex items-center gap-4 rounded-lg px-3 py-2.5 text-ink">
          <Icon name="home" className="size-5" /> Home
        </a>
        <a
          href="#"
          className="flex items-center gap-4 rounded-lg px-3 py-2.5 text-faint transition hover:text-ink"
        >
          <Icon name="search" className="size-5" /> Search
        </a>
      </nav>
      <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-deck p-3">
        <div className="flex items-center justify-between px-3 py-2">
          <p className="font-semibold text-faint">Your library</p>
          <button aria-label="New playlist" className="ctrl-btn size-8">
            <Icon name="plus" className="size-5" />
          </button>
        </div>
        <ul className="mt-1">
          {LIBRARY.map((p, i) => (
            <li key={p.name}>
              <a
                href="#"
                className={clsx(
                  'flex items-center gap-3 rounded-xl p-2 transition hover:bg-ink/5',
                  i === 0 && 'bg-ink/5',
                )}
              >
                <Cover art={p.art} className="size-12" />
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
  );
}
