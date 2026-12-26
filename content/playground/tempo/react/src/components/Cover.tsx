import { clsx } from '@kbach/react';
import type { Art } from '../lib/tracks';

/**
 * An album cover with no picture: gradients and a few shapes, one design per art. size is the
 * classes that size it; big covers get a softer glow inside.
 */
export function Cover({ art, className }: { art: Art; className?: string }) {
  return (
    <div
      className={clsx(
        'relative isolate shrink-0 overflow-hidden rounded-md',
        art === 'sunset' && 'bg-linear-to-b from-amber-4 via-orange-5 to-rose-7',
        art === 'ocean' && 'bg-linear-to-br from-cyan-3 via-sky-6 to-indigo-9',
        art === 'forest' && 'bg-linear-to-t from-emerald-11 via-emerald-7 to-lime-4',
        art === 'neon' && 'bg-linear-to-br from-fuchsia-6 via-violet-8 to-indigo-11',
        art === 'dusk' && 'bg-linear-to-b from-indigo-9 via-purple-7 to-pink-5',
        art === 'citrus' && 'bg-linear-to-tr from-yellow-3 via-lime-4 to-emerald-5',
        className,
      )}
    >
      {/* the sun, or the moon */}
      <span
        className={clsx(
          'absolute rounded-full',
          art === 'sunset' && 'top-[18%] left-1/2 size-[44%] -translate-x-1/2 bg-amber-1/90',
          art === 'ocean' && 'top-[55%] -left-[20%] h-[60%] w-[140%] rounded-[50%] bg-white/25',
          art === 'forest' && 'top-[14%] right-[16%] size-[22%] bg-lime-1/80',
          art === 'neon' &&
            'top-[22%] left-[22%] size-[56%] border-[3px] border-fuchsia-2/80 shadow-[0_0_24px_rgb(232_121_249/0.8)]',
          art === 'dusk' &&
            'top-[16%] right-[18%] size-[30%] bg-pink-1/80 shadow-[0_0_30px_rgb(251_207_232/0.6)]',
          art === 'citrus' &&
            '-right-[15%] -bottom-[15%] size-[75%] border-[10px] border-yellow-1/60 bg-yellow-2/50',
        )}
      />
      {/* the horizon */}
      <span
        className={clsx(
          'absolute inset-x-0 bottom-0',
          art === 'sunset' && 'h-[38%] bg-rose-11/80',
          art === 'ocean' && 'h-[28%] bg-indigo-11/60',
          art === 'forest' &&
            'h-[45%] bg-emerald-12/70 [clip-path:polygon(0_40%,20%_10%,38%_45%,60%_0,80%_35%,100%_15%,100%_100%,0_100%)]',
          art === 'neon' &&
            'h-[30%] bg-[linear-gradient(to_right,rgb(232_121_249/0.5)_1px,transparent_1px),linear-gradient(to_bottom,rgb(232_121_249/0.5)_1px,transparent_1px)] bg-size-[14%_25%]',
          art === 'dusk' && 'h-[22%] bg-indigo-12/70',
          art === 'citrus' && 'hidden',
        )}
      />
      <span className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent mix-blend-multiply" />
    </div>
  );
}
