import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Stat } from '../lib/data';
import { formatCount, formatMoney } from '../lib/format';
import { Sparkline } from './Sparkline';

/** One number, how it moved since last month, and its last twelve weeks. */
export function StatCard({ stat }: { stat: Stat }) {
  const up = stat.change >= 0;
  // spending going down is good news
  const good = stat.label === 'Spending' ? !up : up;
  return (
    <article className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted">{stat.label}</p>
        <span
          className={clsx(
            'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold',
            good ? 'bg-gain/12 text-gain' : 'bg-loss/12 text-loss',
          )}
        >
          <Icon name={up ? 'trending-up' : 'trending-down'} className="size-3.5" />
          {Math.abs(stat.change)}%
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="font-mono text-2xl font-medium tracking-tight tabular-nums xl:text-xl 2xl:text-2xl">
          {stat.kind === 'money' ? formatMoney(stat.value) : formatCount(stat.value)}
        </p>
        <Sparkline
          values={stat.series}
          className={clsx(
            'h-9 w-24 shrink-0 transition sm:w-14 2xl:w-24 group-hover:scale-110',
            good ? 'text-gain' : 'text-loss',
          )}
        />
      </div>
    </article>
  );
}
