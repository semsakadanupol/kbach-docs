import { useState } from 'react';
import { clsx } from '@kbach/react';
import type { Category } from '../lib/data';
import { formatMoney } from '../lib/format';
import { toneText } from '../lib/tones';

const R = 70;
const CIRCLE = 2 * Math.PI * R;

/** Where the money went: a ring of arcs, one per category. Pointing at a category lifts its arc. */
export function SpendingDonut({ categories }: { categories: Category[] }) {
  const [active, setActive] = useState<string | null>(null);
  const total = categories.reduce((sum, c) => sum + c.amount, 0);
  // each arc starts where the ones before it end
  const lengthOf = (c: Category) => (c.amount / total) * CIRCLE;
  const arcs = categories.map((c, i) => ({
    ...c,
    length: lengthOf(c),
    offset: categories.slice(0, i).reduce((sum, b) => sum + lengthOf(b), 0),
  }));
  const focus = categories.find((c) => c.name === active);

  return (
    <section className="card flex flex-col p-5 sm:p-6">
      <p className="text-sm font-medium text-muted">Spending this month</p>
      <div className="relative mx-auto my-6 size-48">
        <svg viewBox="0 0 180 180" className="size-full -rotate-90">
          {arcs.map((a) => (
            <circle
              key={a.name}
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeWidth={active === a.name ? 22 : 16}
              strokeDasharray={`${Math.max(0, a.length - 4)} ${CIRCLE}`}
              strokeDashoffset={-a.offset}
              strokeLinecap="round"
              className={clsx(
                'transition-all duration-300',
                toneText(a.tone),
                active && active !== a.name && 'opacity-25',
              )}
            />
          ))}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center">
          <p className="text-xs text-muted">{focus ? focus.name : 'Total'}</p>
          <p className="font-mono text-xl font-medium tabular-nums">
            {formatMoney(focus ? focus.amount : total, true)}
          </p>
        </div>
      </div>
      <ul className="mt-auto space-y-1">
        {categories.map((c) => (
          <li
            key={c.name}
            onPointerEnter={() => setActive(c.name)}
            onPointerLeave={() => setActive(null)}
            className="flex cursor-default items-center gap-3 rounded-lg px-2 py-1.5 text-sm transition hover:bg-raised"
          >
            <span className={clsx('size-2.5 rounded-full bg-current', toneText(c.tone))} />
            <span className="flex-1">{c.name}</span>
            <span className="font-mono text-muted tabular-nums">
              {Math.round((c.amount / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
