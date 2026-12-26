import { clsx } from '@kbach/react';
import type { Person } from '../lib/board';

/** Faces that overlap, each with its name on hover. */
export function AvatarStack({ people, size = 'sm' }: { people: Person[]; size?: 'sm' | 'md' }) {
  return (
    <div className="flex -space-x-1.5">
      {people.map((p) => (
        <span
          key={p.name}
          title={p.name}
          className={clsx(
            'grid place-items-center rounded-full font-semibold text-white ring-2 ring-sheet transition hover:(z-10 -translate-y-0.5)',
            size === 'sm' ? 'size-6 text-[10px]' : 'size-8 text-xs',
            p.tone === 'amber' && 'bg-amber-6',
            p.tone === 'sky' && 'bg-sky-6',
            p.tone === 'rose' && 'bg-rose-6',
            p.tone === 'emerald' && 'bg-emerald-6',
            p.tone === 'violet' && 'bg-violet-6',
          )}
        >
          {p.initials}
        </span>
      ))}
    </div>
  );
}
