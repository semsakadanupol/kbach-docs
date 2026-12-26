import { useCountdown } from '../hooks/useCountdown';

/** Each part of the time left in its own tile. A number that changes drops in: its key is itself. */
export function CountDown({ to }: { to: string }) {
  return (
    <div className="flex animate-fade-in-up gap-2 animate-delay-500 sm:gap-3">
      {useCountdown(to).map(({ unit, value }) => (
        <div
          key={unit}
          className="flex w-16 flex-col items-center rounded-2xl border border-rule bg-card py-3 sm:w-20"
        >
          <span key={value} className="animate-tick font-display text-3xl tabular-nums sm:text-4xl">
            {value}
          </span>
          <span className="label mt-1 text-dim">{unit}</span>
        </div>
      ))}
    </div>
  );
}
