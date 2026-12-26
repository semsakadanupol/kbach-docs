import { clsx } from '@kbach/react';
import type { Tone } from '../lib/data';

/** A workout to start, in its own color. It lifts under the pointer and sinks while pressed. */
export function WorkoutCard({
  title,
  detail,
  emoji,
  tone,
}: {
  title: string;
  detail: string;
  emoji: string;
  tone: Tone;
}) {
  return (
    <button
      className={clsx(
        'group relative flex h-44 w-40 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl p-4 text-left text-black transition hover:-translate-y-1 active:scale-95 md:w-auto',
        tone === 'volt' && 'bg-volt',
        tone === 'orange' && 'bg-orange-4',
        tone === 'sky' && 'bg-sky-4',
        tone === 'violet' && 'bg-violet-4',
      )}
    >
      {/* a big soft circle in the corner, for depth */}
      <span className="absolute -top-8 -right-8 size-28 rounded-full bg-white/25 transition duration-500 group-hover:scale-125" />
      <span className="relative text-4xl">{emoji}</span>
      <span className="relative">
        <span className="block font-extrabold">{title}</span>
        <span className="mt-0.5 block text-xs font-semibold opacity-70">{detail}</span>
      </span>
    </button>
  );
}
