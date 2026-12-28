import { useState } from 'react';
import { clsx } from '@kbach/react';
import { Icon } from '@kbach/icons/react';
import type { Track } from '../lib/tracks';
import { clock, count } from '../lib/time';
import { Cover } from './Cover';
import { Equalizer } from './Equalizer';

/**
 * One song. Its number turns into a play button on hover; the song playing shows the equalizer
 * instead, in the accent color. The heart remembers itself. A finger can't hover or double-click
 * (pointer-coarse:), so there the play button's ::after covers the whole row, and the heart is
 * always shown, with a hit area past its edges.
 */
export function TrackRow({
  track,
  n,
  current,
  playing,
  onPlay,
}: {
  track: Track;
  n: number;
  current: boolean;
  playing: boolean;
  onPlay: () => void;
}) {
  const [liked, setLiked] = useState(track.id % 3 === 0);
  return (
    <li
      onDoubleClick={onPlay}
      className={clsx(
        'group relative grid grid-cols-[2rem_1fr_4.5rem] items-center gap-4 rounded-xl px-3 py-2 transition hover:bg-ink/5 sm:grid-cols-[2rem_1.4fr_1fr_4.5rem]',
        current && 'bg-ink/5',
      )}
    >
      <button
        onClick={onPlay}
        aria-label={current && playing ? 'Pause' : 'Play ' + track.title}
        className="grid h-8 place-items-center text-faint pointer-coarse:after:absolute pointer-coarse:after:inset-0"
      >
        {current && playing ? (
          <>
            <Equalizer playing className="text-pulse group-hover:hidden" />
            <Icon
              name="pause"
              variant="solid"
              className="hidden size-4 text-ink group-hover:block"
            />
          </>
        ) : (
          <>
            <span className={clsx('tabular-nums group-hover:hidden', current && 'text-pulse')}>
              {n}
            </span>
            <Icon
              name="play"
              variant="solid"
              className="hidden size-4 text-ink group-hover:block"
            />
          </>
        )}
      </button>
      <div className="flex min-w-0 items-center gap-3">
        <Cover art={track.art} className="size-10 rounded-md" />
        <div className="min-w-0">
          <p className={clsx('truncate font-medium', current && 'text-pulse')}>{track.title}</p>
          <p className="truncate text-sm text-faint">{track.artist}</p>
        </div>
      </div>
      <p className="truncate text-sm text-faint tabular-nums max-sm:hidden">{count(track.plays)}</p>
      <div className="flex items-center justify-end gap-3">
        <button
          onClick={() => setLiked((l) => !l)}
          aria-label={liked ? 'Unlike' : 'Like'}
          aria-pressed={liked}
          className="relative z-10 text-faint opacity-0 transition group-hover:opacity-100 after:absolute after:-inset-[13px] hover:scale-110 aria-pressed:(text-pulse opacity-100) active:scale-75 pointer-coarse:opacity-100"
        >
          <Icon
            key={liked ? 'on' : 'off'}
            name="heart"
            variant={liked ? 'solid' : 'outline'}
            animate={liked ? 'pop' : undefined}
            className="size-[18px]"
          />
        </button>
        <span className="w-10 text-right text-sm text-faint tabular-nums">
          {clock(track.length)}
        </span>
      </div>
    </li>
  );
}
