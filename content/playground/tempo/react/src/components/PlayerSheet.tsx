import { useEffect, useRef } from 'react';
import { clsx } from '@kbach/react';
import { Icon, type IconName } from '@kbach/icons/react';
import type { Player } from '../hooks/usePlayer';
import { clock } from '../lib/time';
import { PLAYLIST } from '../lib/tracks';
import { Cover } from './Cover';

/**
 * The whole player: a big cover, the seek bar and the controls. A phone's: it slides up over the
 * page, and its arrow or Escape puts it away (inert while it's away).
 */
export function PlayerSheet({
  player,
  position,
  open,
  onClose,
}: {
  player: Player;
  position: number;
  open: boolean;
  onClose: () => void;
}) {
  const { track, playing } = player;
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    close.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <section
      inert={!open}
      role="dialog"
      aria-label="Player"
      className={clsx(
        'fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-stage p-safe transition-transform duration-300 ease-out md:hidden',
        open ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      <div className="mx-auto max-w-lg px-6 pt-2 pb-6">
        <div className="flex items-center justify-between">
          <button
            ref={close}
            onClick={onClose}
            aria-label="Close the player"
            className="-ml-3 grid size-11 place-items-center rounded-full active:bg-ink/10"
          >
            <Icon name="chevron-down" className="size-6" />
          </button>
          <p className="text-sm font-semibold">{PLAYLIST.title}</p>
          <span className="-mr-3 grid size-11 place-items-center">
            <Icon name="more-horizontal" title="More" className="size-5" />
          </span>
        </div>
        {/* as big as the screen allows, with room for everything under it */}
        <div className="mt-6 flex justify-center">
          <Cover
            art={track.art}
            className="size-[clamp(160px,min(100vw-64px,45dvh),420px)] rounded-3xl shadow-2xl"
          />
        </div>
        <p className="mt-8 truncate text-2xl font-extrabold">{track.title}</p>
        <p className="mt-1 truncate text-faint">
          {track.artist} · {track.album}
        </p>
        <SeekBar position={position} length={track.length} onSeek={player.seek} />
        <div className="mt-4 flex items-center justify-center gap-6">
          <Skip label="Previous" icon="skip-back" onClick={player.previous} />
          <button
            onClick={player.toggle}
            aria-label={playing ? 'Pause' : 'Play'}
            className="grid size-[72px] place-items-center rounded-full bg-ink text-stage transition active:scale-95"
          >
            <Icon name={playing ? 'pause' : 'play'} variant="solid" className="size-8" />
          </button>
          <Skip label="Next" icon="skip-forward" onClick={player.next} />
        </div>
      </div>
    </section>
  );
}

/** Where in the song it is. A tap on the bar goes there, and a finger can drag it. */
function SeekBar({
  position,
  length,
  onSeek,
}: {
  position: number;
  length: number;
  onSeek: (seconds: number) => void;
}) {
  const done = position / length;
  const go = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onSeek(Math.round(((e.clientX - box.left) / box.width) * length));
  };
  return (
    <>
      <div
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          go(e);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && go(e)}
        className="relative mt-4 h-11 cursor-pointer touch-none"
      >
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-ink/15">
          <div className="h-full rounded-full bg-pulse" style={{ width: `${done * 100}%` }} />
        </div>
        {/* (the knob stays inside the bar: 8px is half of it) */}
        <div
          className="absolute top-1/2 size-4 -translate-1/2 rounded-full bg-pulse"
          style={{ left: `calc(8px + (100% - 16px) * ${done})` }}
        />
      </div>
      <p className="flex justify-between text-xs text-faint tabular-nums">
        <span>{clock(position)}</span>
        <span>-{clock(length - position)}</span>
      </p>
    </>
  );
}

function Skip({ label, icon, onClick }: { label: string; icon: IconName; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="grid size-14 place-items-center rounded-full transition active:(scale-90 bg-ink/10)"
    >
      <Icon name={icon} variant="solid" className="size-7" />
    </button>
  );
}
