import { useState } from 'react';
import { DAY_NAMES, GOAL, WEEK, fmt, scaleOf, type Metric } from '../lib/data';

/**
 * The week as bars, against the goal line. A click on a bar reads its day; Steps / Calories switches
 * what they measure, and the bars grow or shrink to it.
 */
export function WeekChart() {
  const [metric, setMetric] = useState<Metric>('steps');
  const [picked, setPicked] = useState(WEEK.length - 1);
  const max = scaleOf(metric);
  return (
    <section className="tile">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="caption">{DAY_NAMES[picked]}</p>
          <p className="mt-1 text-3xl font-extrabold tabular-nums">
            {fmt(WEEK[picked][metric])}{' '}
            <span className="text-base font-semibold text-dim">
              {metric === 'steps' ? 'steps' : 'kcal'}
            </span>
          </p>
        </div>
        <div role="group" aria-label="Measure" className="flex rounded-full bg-track p-1">
          {(['steps', 'calories'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMetric(m)}
              aria-pressed={metric === m}
              className="h-9 rounded-full px-4 text-xs font-bold text-dim capitalize transition hover:text-ink aria-pressed:(bg-ink text-screen) pointer-coarse:h-11"
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="relative -mx-1 mt-6 flex h-36 items-end">
        {/* the goal line */}
        <div
          style={{ bottom: `${(GOAL[metric] / max) * 100}%` }}
          className="absolute inset-x-1 border-t border-dashed border-dim/50 transition-all duration-500"
        />
        {/* (no gaps: each bar's room, all the way to its neighbor, takes the click) */}
        {WEEK.map((d, i) => (
          <button
            key={i}
            onClick={() => setPicked(i)}
            aria-pressed={i === picked}
            aria-label={`${DAY_NAMES[i]}: ${fmt(d[metric])}`}
            data-goal={d[metric] >= GOAL[metric] || undefined}
            className="group flex h-full flex-1 items-end justify-center px-1"
          >
            <span
              style={{ height: `${(d[metric] / max) * 100}%` }}
              className="relative w-full max-w-9 rounded-full bg-track transition-all duration-500 group-hover:opacity-80 group-data-goal:bg-ink group-aria-pressed:bg-volt"
            />
          </button>
        ))}
      </div>
      <div className="-mx-1 mt-2 flex text-center text-xs font-bold text-dim" aria-hidden="true">
        {WEEK.map((d, i) => (
          <span key={i} data-on={i === picked || undefined} className="flex-1 data-on:text-ink">
            {d.day}
          </span>
        ))}
      </div>
    </section>
  );
}
