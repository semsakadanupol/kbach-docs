import { clsx } from '@kbach/react';
import type { Shape, Sky } from '../data/projects';

/**
 * A project's "photo": a building made of nothing but boxes, gradients and clip paths, in front of
 * the light of a time of day.
 */
export function Building({ shape, sky }: { shape: Shape; sky: Sky }) {
  return (
    <div
      className={clsx(
        'absolute inset-0',
        sky === 'dawn' &&
          'bg-linear-to-b from-rose-2 via-amber-2 to-orange-3 dark:(from-rose-9 via-amber-9 to-orange-8)',
        sky === 'day' && 'bg-linear-to-b from-sky-3 to-sky-1 dark:(from-sky-9 to-sky-11)',
        sky === 'dusk' &&
          'bg-linear-to-b from-violet-4 via-rose-3 to-amber-3 dark:(from-violet-10 via-rose-9 to-amber-8)',
        sky === 'night' && 'bg-linear-to-b from-indigo-11 to-violet-9',
      )}
    >
      <div className="absolute top-[14%] right-[16%] size-14 rounded-full bg-white/70 blur-[1px] dark:bg-amber-2/60" />
      <div className="absolute inset-0 transition duration-700 ease-out group-hover:scale-105 *:absolute">
        {shape === 'tower' && (
          <>
            <Windows className="bottom-0 left-[28%] h-[82%] w-[40%] bg-stone-1 shadow-2xl" />
            <Windows className="bottom-0 left-[58%] h-[55%] w-[22%] bg-stone-3" />
          </>
        )}
        {shape === 'arch' && (
          <>
            <div className="bottom-0 left-1/2 h-[78%] w-[52%] -translate-x-1/2 rounded-t-full bg-stone-1 shadow-2xl" />
            <div className="bottom-0 left-1/2 h-[46%] w-[22%] -translate-x-1/2 rounded-t-full bg-stone-9" />
          </>
        )}
        {shape === 'stair' && (
          <div className="inset-x-[12%] bottom-0 h-[70%] bg-orange-1 shadow-2xl [clip-path:polygon(0_100%,0_75%,25%_75%,25%_50%,50%_50%,50%_25%,75%_25%,75%_0,100%_0,100%_100%)]" />
        )}
        {shape === 'dome' && (
          <>
            <div className="bottom-[18%] left-1/2 aspect-[2/1] w-[62%] -translate-x-1/2 rounded-t-full bg-stone-1 shadow-2xl" />
            <div className="inset-x-[14%] bottom-0 h-[18%] bg-stone-3" />
          </>
        )}
        {shape === 'slab' && (
          <>
            <div className="bottom-[38%] left-[16%] h-[20%] w-[60%] bg-stone-1 shadow-2xl" />
            <div className="bottom-[18%] left-[30%] h-[20%] w-[56%] bg-stone-2 shadow-xl" />
            <div className="bottom-0 left-[22%] h-[18%] w-[10%] bg-stone-3" />
            <div className="bottom-[42%] left-[22%] h-[12%] w-[26%] bg-sky-9/60" />
          </>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/25 to-transparent" />
    </div>
  );
}

/** A wall of windows: two stripes crossing, repeated. */
function Windows({ className }: { className: string }) {
  return (
    <div
      className={clsx(
        'bg-[linear-gradient(to_right,transparent_62%,rgb(0_0_0/0.18)_62%),linear-gradient(to_bottom,transparent_70%,rgb(0_0_0/0.18)_70%)] bg-size-[18px_22px]',
        className,
      )}
    />
  );
}
