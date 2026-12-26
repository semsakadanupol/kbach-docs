import { clsx } from '@kbach/react';
import type { Tone } from '../lib/recipes';

/** A recipe's picture: its emoji on a plate, in its tone's color, with a soft ring around it. */
export function Dish({ emoji, tone, size }: { emoji: string; tone: Tone; size: 'sm' | 'lg' }) {
  return (
    <div
      className={clsx(
        'relative grid shrink-0 place-items-center overflow-hidden',
        size === 'lg'
          ? 'h-56 rounded-[36px] text-[96px] sm:(h-80 text-[136px])'
          : 'size-20 rounded-3xl text-4xl',
        tone === 'tomato' && 'bg-orange-2 dark:bg-orange-11',
        tone === 'basil' && 'bg-green-2 dark:bg-green-11',
        tone === 'saffron' && 'bg-amber-2 dark:bg-amber-11',
        tone === 'berry' && 'bg-pink-2 dark:bg-pink-11',
        tone === 'ocean' && 'bg-sky-2 dark:bg-sky-11',
      )}
    >
      <span
        className={clsx(
          'absolute rounded-full bg-white/50 dark:bg-white/8',
          size === 'lg' ? 'size-44 sm:size-60' : 'size-14',
        )}
      />
      <span className="relative leading-none transition duration-300 group-hover:(scale-110 -rotate-6)">
        {emoji}
      </span>
    </div>
  );
}
