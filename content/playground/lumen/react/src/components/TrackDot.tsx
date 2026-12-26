import { clsx } from '@kbach/react';
import type { Track } from '../data/schedule';

/** A track's name after its colored dot. */
export function TrackDot({ track }: { track: Track }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className={clsx(
          'size-2 rounded-full',
          track === 'design' && 'bg-rose-5',
          track === 'code' && 'bg-sky-5',
          track === 'workshop' && 'bg-volt',
          track === 'break' && 'bg-stone-5',
        )}
      />
      {track}
    </span>
  );
}
