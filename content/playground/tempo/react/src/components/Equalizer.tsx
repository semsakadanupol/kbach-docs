import { clsx } from '@kbach/react';

/** Four bars that dance while the song plays, and rest when it's paused (animate-paused). */
export function Equalizer({ playing, className }: { playing: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={clsx('flex h-3.5 items-end gap-[2px]', className)}>
      {[0, -320, -560, -150].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className={clsx(
            'h-full w-[3px] origin-bottom animate-eq rounded-full bg-current',
            !playing && 'animate-paused',
          )}
        />
      ))}
    </span>
  );
}
