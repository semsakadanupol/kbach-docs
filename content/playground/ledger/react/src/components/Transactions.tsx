import { useState } from 'react';
import { clsx } from '@kbach/react';
import type { Status, Transaction } from '../lib/data';
import { formatMoney } from '../lib/format';
import { toneSoft } from '../lib/tones';

const FILTERS: (Status | 'all')[] = ['all', 'paid', 'pending', 'failed'];

/** The latest payments, with a filter by status and a search by name. */
export function Transactions({ items }: { items: Transaction[] }) {
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [query, setQuery] = useState('');
  const shown = items.filter(
    (t) =>
      (filter === 'all' || t.status === filter) &&
      t.name.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <h2 className="text-lg font-semibold tracking-tight">Transactions</h2>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Status"
            className="flex rounded-xl bg-raised p-1 text-xs font-semibold"
          >
            {FILTERS.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                onClick={() => setFilter(f)}
                className="segment capitalize aria-selected:(bg-surface text-ink shadow-sm)"
              >
                {f}
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a name"
            className="h-9 w-40 rounded-xl border border-line bg-surface px-3 text-sm outline-none transition placeholder:text-muted focus:(border-brand ring-4 ring-brand/15) pointer-coarse:h-11"
          />
        </div>
      </div>
      <table className="w-full table-fixed text-sm">
        <thead className="border-y border-line bg-raised/60 text-left text-xs text-muted">
          <tr className="*:px-5 *:py-2.5 *:font-medium sm:*:px-6">
            <th>Name</th>
            <th className="w-[18%] max-sm:hidden">Date</th>
            <th className="w-[20%] max-md:hidden">Status</th>
            <th className="w-36 text-right sm:w-40">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {shown.map((t) => (
            <tr
              key={t.id}
              className="animate-fade-in transition hover:bg-raised/60 *:px-5 *:py-3.5 sm:*:px-6"
            >
              <td>
                <div className="flex items-center gap-3">
                  <span
                    className={clsx(
                      'grid size-9 shrink-0 place-items-center rounded-xl text-xs font-bold',
                      toneSoft(t.tone),
                    )}
                  >
                    {t.name
                      .split(' ')
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{t.name}</p>
                    <p className="truncate text-xs text-muted">
                      {t.detail}
                      {/* a phone has no room for the status column */}
                      {t.status !== 'paid' && (
                        <span className="md:hidden">
                          {' · '}
                          <span className="capitalize">{t.status}</span>
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </td>
              <td className="text-muted max-sm:hidden">{t.date}</td>
              <td className="max-md:hidden">
                <span
                  className={clsx(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize',
                    t.status === 'paid' && 'bg-gain/12 text-gain',
                    t.status === 'pending' && 'bg-amber-5/15 text-amber-9 dark:text-amber-3',
                    t.status === 'failed' && 'bg-loss/12 text-loss',
                  )}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {t.status}
                </span>
              </td>
              <td
                className={clsx(
                  'text-right font-mono font-medium tabular-nums',
                  t.amount > 0 && t.status !== 'failed' && 'text-gain',
                  // it never came in
                  t.status === 'failed' && 'text-muted line-through',
                )}
              >
                {t.amount > 0 ? '+' : ''}
                {formatMoney(t.amount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {shown.length === 0 && (
        <p className="p-10 text-center text-sm text-muted">Nothing matches.</p>
      )}
    </section>
  );
}
