import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Plan } from '../lib/content';

/** One plan. The featured one is taller, in a gradient border: a gradient box, 1px of it showing. */
export function PriceCard({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  return (
    <div
      className={clsx(
        'rounded-[1.75rem]',
        plan.featured
          ? 'bg-linear-to-b from-violet-5 via-fuchsia-5 to-amber-4 p-px shadow-2xl shadow-violet-6/25 md:-my-4'
          : 'border border-edge',
      )}
    >
      <div
        className={clsx(
          'flex h-full flex-col rounded-[calc(1.75rem-1px)] bg-panel p-7',
          plan.featured && 'md:py-11',
        )}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{plan.name}</h3>
          {plan.featured && (
            <span className="rounded-full bg-glow/15 px-2.5 py-1 text-xs font-semibold text-glow">
              Most loved
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-pretty text-soft">{plan.blurb}</p>
        <p className="mt-6 flex items-baseline gap-1">
          <span className="text-5xl font-semibold tracking-tight">
            ${yearly ? plan.yearly : plan.monthly}
          </span>
          <span className="text-sm text-soft">/ month</span>
        </p>
        <p className="h-5 text-xs text-soft">{yearly && 'billed yearly'}</p>
        <ul className="mt-6 space-y-3 text-sm">
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-glow/15 text-glow">
                <Icon name="check" variant="solid" className="size-3" />
              </span>
              {f}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex pt-8 *:(flex-1 justify-center)">
          <a href="#" className={plan.featured ? 'btn-primary' : 'btn-ghost ring-1 ring-edge'}>
            {plan.cta}
          </a>
        </div>
      </div>
    </div>
  );
}
