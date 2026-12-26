import { useState } from 'react';
import { Icon } from '@kbach/icons/react';
import { money } from '../lib/money';

/** Hello, and the total: the eye hides it from people looking over your shoulder. */
export function BalanceHeader({ total }: { total: number }) {
  const [hidden, setHidden] = useState(false);
  return (
    <header className="px-5">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-full bg-amber-4 font-extrabold text-amber-11">
          SK
        </span>
        <div>
          <p className="text-xs font-semibold text-dim">Good morning</p>
          <p className="font-extrabold">Sam Kim</p>
        </div>
        <button
          aria-label="Notifications"
          className="group relative ml-auto grid size-11 place-items-center rounded-full bg-panel transition hover:bg-hush active:scale-95"
        >
          <Icon name="bell" animate="wiggle" trigger="group-hover" className="size-[22px]" />
          <span className="absolute top-2.5 right-3 size-2 rounded-full bg-rose-5 ring-2 ring-panel" />
        </button>
      </div>

      <p className="mt-8 text-sm font-semibold text-dim">Total balance</p>
      <div className="mt-1 flex items-center gap-3">
        <h1 className="text-[40px] leading-tight font-extrabold tracking-tight tabular-nums sm:text-5xl">
          {hidden ? '$ ••••••' : money(total)}
        </h1>
        <button
          onClick={() => setHidden((h) => !h)}
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-hush transition hover:opacity-80 active:scale-95"
        >
          <Icon name={hidden ? 'eye-off' : 'eye'} className="size-5" />
        </button>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-dim">
        <span className="inline-flex items-center gap-1 rounded-full bg-mint/15 px-2 py-0.5 font-extrabold text-mint">
          <Icon name="trending-up" className="size-3.5" /> 4.2%
        </span>
        this month
      </p>
    </header>
  );
}
