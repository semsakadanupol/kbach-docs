import { Icon } from '@kbach/icons/react';
import { HEART } from '../lib/data';

/** The heart rate now, and the last hour as thin bars. */
export function HeartTile({ bpm }: { bpm: number }) {
  const max = Math.max(...HEART);
  const min = Math.min(...HEART);
  return (
    <section className="tile flex items-center gap-4">
      <span className="grid size-12 place-items-center rounded-2xl bg-rose-5/15 text-rose-5">
        <Icon name="heart" variant="solid" animate="beat" className="size-6" />
      </span>
      <div className="flex-1">
        <p className="caption">Heart rate</p>
        <p className="mt-0.5 text-2xl font-extrabold tabular-nums">
          {bpm} <span className="text-sm font-semibold text-dim">bpm</span>
        </p>
      </div>
      <div className="flex h-12 items-end gap-1 sm:gap-2" aria-hidden="true">
        {HEART.map((v, i) => (
          <span
            key={i}
            style={{ height: 8 + ((v - min) / (max - min)) * 40 }}
            className="w-1.5 rounded-full bg-rose-5"
          />
        ))}
      </div>
    </section>
  );
}
