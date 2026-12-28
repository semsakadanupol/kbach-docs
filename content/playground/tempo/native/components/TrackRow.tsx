import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Track } from '../lib/tracks';
import { clock, count } from '../lib/time';
import { Cover } from './Cover';
import { Equalizer } from './Equalizer';

/**
 * One song: a tap anywhere on it plays it (or pauses it). The song playing shows the equalizer
 * instead of its number, in the accent color. The heart remembers itself, with a finger's room
 * past its edges (-m-[13px]).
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
    <Pressable
      onPress={onPlay}
      aria-label={current && playing ? 'Pause' : 'Play ' + track.title}
      className={clsx(
        'flex-row items-center gap-2 rounded-xl px-3 min-[360px]:gap-4 py-2 active:bg-ink/5',
        current && 'bg-ink/5',
      )}
    >
      <View className="w-6 items-center min-[360px]:w-8">
        {current && playing ? (
          <Equalizer playing />
        ) : (
          <Text
            className={clsx('font-sans text-base leading-6', current ? 'text-pulse' : 'text-faint')}
          >
            {n}
          </Text>
        )}
      </View>
      <View className="flex-[1.4] flex-row items-center gap-3">
        <Cover art={track.art} size={40} className="rounded-md" />
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className={clsx(
              'font-sans-medium text-base leading-5',
              current ? 'text-pulse' : 'text-ink',
            )}
          >
            {track.title}
          </Text>
          <Text numberOfLines={1} className="font-sans text-sm leading-5 text-faint">
            {track.artist}
          </Text>
        </View>
      </View>
      <Text
        numberOfLines={1}
        className="flex-1 font-sans text-sm leading-5 text-faint max-sm:hidden"
      >
        {count(track.plays)}
      </Text>
      <View className="flex-row items-center justify-end gap-3 min-[360px]:w-[72px]">
        <Pressable
          onPress={() => setLiked((l) => !l)}
          aria-label={liked ? 'Unlike' : 'Like'}
          aria-pressed={liked}
          className="-m-[13px] size-11 items-center justify-center active:scale-75"
        >
          <Icon
            key={liked ? 'on' : 'off'}
            name="heart"
            variant={liked ? 'solid' : 'outline'}
            animate={liked ? 'pop' : undefined}
            className={clsx('size-[18px]', liked ? 'text-pulse' : 'text-faint')}
          />
        </Pressable>
        <Text className="w-8 text-right min-[360px]:w-10 font-sans text-sm leading-5 text-faint">
          {clock(track.length)}
        </Text>
      </View>
    </Pressable>
  );
}
