import { useEffect, useState } from 'react';
import type { Track } from '../lib/tracks';

/**
 * What's playing and where in it: the clock ticks while playing, and the next song starts when one
 * ends. There's no sound: it's the state a real player keeps around its <audio>.
 */
export function usePlayer(tracks: Track[]) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState(42);
  const track = tracks[index];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setPosition((p) => p + 1), 1000);
    return () => clearInterval(timer);
  }, [playing]);

  const play = (i: number) => {
    setIndex((i + tracks.length) % tracks.length);
    setPosition(0);
    setPlaying(true);
  };

  // the song ended: on to the next (state set while rendering, as React allows for this)
  if (position >= track.length) play(index + 1);

  return {
    track,
    index,
    playing,
    position,
    /** play this song (the same one: pause or go on) */
    select: (i: number) => (i === index ? setPlaying((p) => !p) : play(i)),
    toggle: () => setPlaying((p) => !p),
    next: () => play(index + 1),
    previous: () => (position > 3 ? setPosition(0) : play(index - 1)),
    seek: (seconds: number) => setPosition(Math.min(track.length - 1, Math.max(0, seconds))),
  };
}

export type Player = ReturnType<typeof usePlayer>;
