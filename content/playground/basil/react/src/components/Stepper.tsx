import { Icon } from '@kbach/icons/react';

/** − value + between min and max; a button greys out at its end (disabled:). */
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 12,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="flex items-center rounded-full bg-crumb p-1">
      <button
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        aria-label="Fewer"
        className="grid size-11 place-items-center rounded-full bg-plate transition active:scale-90 disabled:opacity-30"
      >
        <Icon name="minus" variant="solid" className="size-[18px]" />
      </button>
      <span aria-live="polite" className="w-10 text-center font-extrabold tabular-nums">
        {value}
      </span>
      <button
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label="More"
        className="grid size-11 place-items-center rounded-full bg-ink text-cream transition active:scale-90 disabled:opacity-30"
      >
        <Icon name="plus" variant="solid" className="size-[18px]" />
      </button>
    </div>
  );
}
