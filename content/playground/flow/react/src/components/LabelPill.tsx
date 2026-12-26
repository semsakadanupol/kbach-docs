import { clsx } from '@kbach/react';
import type { Label } from '../lib/board';

/** A label's colored pill. Every color class is written out here, where Kbach's build finds it. */
export function LabelPill({ label, className }: { label: Label; className?: string }) {
  return (
    <span
      className={clsx(
        'pill capitalize',
        label === 'design' && 'bg-fuchsia-5/12 text-fuchsia-8 dark:text-fuchsia-3',
        label === 'build' && 'bg-sky-5/12 text-sky-8 dark:text-sky-3',
        label === 'bug' && 'bg-rose-5/12 text-rose-8 dark:text-rose-3',
        label === 'research' && 'bg-amber-5/15 text-amber-9 dark:text-amber-3',
        label === 'launch' && 'bg-emerald-5/12 text-emerald-8 dark:text-emerald-3',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
