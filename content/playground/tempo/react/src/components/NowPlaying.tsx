import { Icon } from '@kbach/icons/react';
import type { Player } from '../hooks/usePlayer';
import { clock } from '../lib/time';
import { Cover } from './Cover';
import { Equalizer } from './Equalizer';

/**
 * The bar at the bottom: the song, the controls, and where in the song it is. A click anywhere on
 * the bar seeks there; its knob shows on hover. On a phone it sits above the home bar and beside
 * the notch (the safe-or classes: the safe area, or the usual padding if that's more).
 * A phone has no room for the seek bar: there a tap on the song opens the whole player (onOpen).
 */
export function NowPlaying({
  player,
  position,
  onOpen,
}: {
  player: Player;
  position: number;
  onOpen: () => void;
}) {
  const { track, playing } = player;
  const progress = (position / track.length) * 100;
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    player.seek(((e.clientX - box.left) / box.width) * track.length);
  };
  return (
    <footer className="grid grid-cols-[1fr_auto] items-center gap-4 border-t border-hairline bg-deck/90 pt-3 pr-safe-or-4 pb-safe-or-3 pl-safe-or-4 backdrop-blur-xl md:grid-cols-[1fr_1.4fr_1fr]">
      <div className="relative flex min-w-0 items-center gap-3">
        <button
          onClick={onOpen}
          aria-label="Open the player"
          className="absolute inset-0 z-10 rounded-lg md:hidden"
        />
        <Cover
          key={track.id}
          art={track.art}
          className="size-14 animate-zoom-in rounded-md shadow-lg"
        />
        <div className="min-w-0">
          <p className="truncate font-semibold">{track.title}</p>
          <p className="flex items-center gap-2 truncate text-sm text-faint">
            <Equalizer playing={playing} className="h-2.5 text-pulse" />
            {track.artist}
          </p>
        </div>
        <button aria-label="Like" className="ctrl-btn max-md:hidden">
          <Icon name="heart" className="size-[18px]" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <div className="flex items-center gap-3">
          <button onClick={player.previous} aria-label="Previous" className="ctrl-btn">
            <Icon name="skip-back" variant="solid" className="size-5" />
          </button>
          <button
            onClick={player.toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            className="grid size-10 place-items-center rounded-full bg-ink text-stage transition hover:scale-105 active:scale-90 pointer-coarse:size-11"
          >
            <Icon name={playing ? 'pause' : 'play'} variant="solid" className="size-5" />
          </button>
          <button onClick={player.next} aria-label="Next" className="ctrl-btn">
            <Icon name="skip-forward" variant="solid" className="size-5" />
          </button>
        </div>
        <div className="flex w-full items-center gap-2 text-[11px] text-faint tabular-nums max-md:hidden">
          <span className="w-9 text-right">{clock(position)}</span>
          <div
            onClick={seek}
            className="group relative h-4 flex-1 cursor-pointer pointer-coarse:after:(absolute inset-x-0 -inset-y-3)"
          >
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink/15">
              <div
                className="h-full rounded-full bg-ink transition-[width] duration-1000 ease-linear group-hover:bg-pulse"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div
              className="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-ink opacity-0 shadow transition group-hover:opacity-100"
              style={{ left: `${progress}%` }}
            />
          </div>
          <span className="w-9">{clock(track.length)}</span>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 text-faint max-md:hidden">
        <Icon name="volume" className="size-[18px]" />
        <div className="h-1 w-24 rounded-full bg-ink/15">
          <div className="h-full w-2/3 rounded-full bg-ink/60" />
        </div>
      </div>
    </footer>
  );
}
