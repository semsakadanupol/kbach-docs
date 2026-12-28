import { memo } from 'react';
import { Icon } from '@kbach/icons/react';
import { PLAYLIST } from '../lib/tracks';
import { count } from '../lib/time';
import type { Player } from '../hooks/usePlayer';
import { Cover } from './Cover';

/** The playlist's head: its cover, its name in big letters, and the big play button. */
export const PlaylistHero = memo(function PlaylistHero({
  player,
  total,
}: {
  player: Player;
  total: number;
}) {
  return (
    <header className="relative isolate px-6 pt-8 pb-6 sm:px-8">
      {/* the cover's colors, blurred into the page behind it */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[150%] bg-linear-to-b from-fuchsia-6/50 via-violet-8/20 to-transparent dark:from-fuchsia-8/60" />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
        <Cover
          art={PLAYLIST.art}
          className="size-44 rounded-xl shadow-2xl shadow-black/40 transition duration-500 hover:(scale-105 -rotate-2) sm:size-56"
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold">Playlist</p>
          <h1 className="mt-2 text-5xl leading-none font-extrabold tracking-tight text-balance sm:text-7xl xl:text-8xl">
            {PLAYLIST.title}
          </h1>
          <p className="mt-4 max-w-xl text-sm text-pretty text-ink/70">{PLAYLIST.blurb}</p>
          <p className="mt-2 text-sm">
            <b className="font-semibold">{PLAYLIST.owner}</b>
            <span className="text-ink/70">
              {' '}
              · {count(PLAYLIST.likes)} saves · {total} songs
            </span>
          </p>
        </div>
      </div>
      <div className="mt-8 flex items-center gap-5">
        <button
          onClick={player.toggle}
          aria-label={player.playing ? 'Pause' : 'Play'}
          className="grid size-14 place-items-center rounded-full bg-pulse text-white shadow-xl shadow-pulse/40 transition hover:scale-105 active:scale-95"
        >
          <Icon name={player.playing ? 'pause' : 'play'} variant="solid" className="size-6" />
        </button>
        <button aria-label="Shuffle" className="ctrl-btn">
          <Icon name="shuffle" className="size-5" />
        </button>
        <button aria-label="More" className="ctrl-btn">
          <Icon name="more-horizontal" className="size-5" />
        </button>
      </div>
    </header>
  );
});
