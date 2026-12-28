import { useEffect, useMemo, useReducer } from 'react';
import type { Track } from '../lib/tracks';

interface State {
  index: number;
  playing: boolean;
  position: number;
}

type Action =
  | { type: 'tick' | 'toggle' | 'next' | 'previous' }
  | { type: 'select'; index: number }
  | { type: 'seek'; seconds: number };

/**
 * What's playing and where in it: the clock ticks while playing, and the next song starts when one
 * ends. There's no sound: it's the state a real player keeps around its <audio>.
 *
 * `position` changes every second, `player` only when something is pressed or a song ends. Apart,
 * so the parts that don't show the time (in memo()) aren't drawn again at every tick.
 */
export function usePlayer(tracks: Track[]) {
  const [{ index, playing, position }, send] = useReducer(
    (now: State, action: Action): State => {
      const play = (i: number): State => ({
        index: (i + tracks.length) % tracks.length,
        playing: true,
        position: 0,
      });
      const { length } = tracks[now.index];
      switch (action.type) {
        case 'tick':
          return now.position + 1 < length
            ? { ...now, position: now.position + 1 }
            : play(now.index + 1);
        case 'toggle':
          return { ...now, playing: !now.playing };
        case 'next':
          return play(now.index + 1);
        case 'previous':
          return now.position > 3 ? { ...now, position: 0 } : play(now.index - 1);
        case 'select':
          return action.index === now.index
            ? { ...now, playing: !now.playing }
            : play(action.index);
        case 'seek':
          return { ...now, position: Math.min(length - 1, Math.max(0, action.seconds)) };
      }
    },
    { index: 0, playing: true, position: 42 },
  );

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => send({ type: 'tick' }), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  const player = useMemo(
    () => ({
      track: tracks[index],
      index,
      playing,
      /** play this song (the same one: pause or go on) */
      select: (i: number) => send({ type: 'select', index: i }),
      toggle: () => send({ type: 'toggle' }),
      next: () => send({ type: 'next' }),
      previous: () => send({ type: 'previous' }),
      seek: (seconds: number) => send({ type: 'seek', seconds }),
    }),
    [tracks, index, playing],
  );
  return { player, position };
}

export type Player = ReturnType<typeof usePlayer>['player'];
