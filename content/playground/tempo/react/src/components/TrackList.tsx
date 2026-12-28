import { memo } from 'react';
import { Icon } from '@kbach/icons/react';
import type { Track } from '../lib/tracks';
import type { Player } from '../hooks/usePlayer';
import { TrackRow } from './TrackRow';

/** The songs, with a header row; a song starts on a click on its number or a double click. */
export const TrackList = memo(function TrackList({
  tracks,
  player,
}: {
  tracks: Track[];
  player: Player;
}) {
  return (
    <section className="px-3 pb-8 sm:px-5">
      <div className="grid grid-cols-[2rem_1fr_4.5rem] gap-4 border-b border-hairline px-3 pb-2 text-xs font-semibold tracking-wider text-faint uppercase sm:grid-cols-[2rem_1.4fr_1fr_4.5rem]">
        <span className="text-center">#</span>
        <span>Title</span>
        <span className="max-sm:hidden">Plays</span>
        <span className="flex justify-end pr-1">
          <Icon name="clock" title="Length" className="size-4" />
        </span>
      </div>
      <ol className="mt-2 space-y-0.5 stagger-50 *:animate-fade-in-up">
        {tracks.map((t, i) => (
          <TrackRow
            key={t.id}
            track={t}
            n={i + 1}
            current={player.index === i}
            playing={player.playing}
            onPlay={() => player.select(i)}
          />
        ))}
      </ol>
    </section>
  );
});
