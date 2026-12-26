import { useState } from 'react';
import { Icon, type IconName } from '@kbach/icons/react';

const TABS: { label: string; icon: IconName }[] = [
  { label: 'Today', icon: 'home' },
  { label: 'Workouts', icon: 'zap' },
  { label: 'Progress', icon: 'chart-line' },
  { label: 'You', icon: 'user' },
];

/** The tabs, floating above a phone's home bar; the open one is a pill with its name. */
export function TabBar() {
  const [open, setOpen] = useState(0);
  return (
    <nav
      aria-label="App"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-10 px-safe-or-5 pb-safe-or-4"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md justify-between rounded-full bg-night p-2 shadow-2xl ring-1 ring-white/10">
        {TABS.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setOpen(i)}
            aria-current={i === open ? 'page' : undefined}
            aria-label={t.label}
            className="group flex h-12 min-w-12 items-center justify-center gap-2 rounded-full text-sm font-extrabold text-white/60 transition hover:text-white aria-[current=page]:(bg-volt px-5 text-night)"
          >
            <Icon name={t.icon} className="size-5" />
            <span className="hidden group-aria-[current=page]:inline">{t.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
