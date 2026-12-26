import { ACTIVITY } from '../lib/data';
import { money } from '../lib/money';

/** Recent payments, a group per day; money in is green. */
export function ActivityList() {
  return (
    <section className="space-y-5 px-5">
      <div className="flex items-center justify-between">
        <h2 className="heading">Activity</h2>
        <a
          href="#"
          className="flex min-h-11 items-center text-sm font-bold text-mint hover:underline"
        >
          See all
        </a>
      </div>
      {ACTIVITY.map((group) => (
        <div key={group.title}>
          <h3 className="mb-2 text-xs font-bold tracking-widest text-dim uppercase">
            {group.title}
          </h3>
          <ul className="divide-y divide-hush rounded-3xl bg-panel px-4 py-1">
            {group.data.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-hush text-xl">
                  {p.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{p.name}</p>
                  <p className="truncate text-xs font-semibold text-dim">{p.detail}</p>
                </div>
                <p
                  data-in={p.amount > 0 || undefined}
                  className="text-[15px] font-extrabold tabular-nums data-in:text-mint"
                >
                  {money(p.amount, true)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
