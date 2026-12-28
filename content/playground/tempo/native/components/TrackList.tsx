import { memo } from 'react';
import { Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import type { Track } from '../lib/tracks';
import type { Player } from '../hooks/usePlayer';
import { Appear } from './Appear';
import { TrackRow } from './TrackRow';

/** The songs, under a header row. */
export const TrackList = memo(function TrackList({
  tracks,
  player,
}: {
  tracks: Track[];
  player: Player;
}) {
  return (
    <View className="px-3 pb-8 sm:px-5">
      <View className="flex-row items-center gap-2 border-b min-[360px]:gap-4 border-hairline px-3 pb-2">
        <Text className="w-6 text-center min-[360px]:w-8 font-sans-semibold text-xs leading-4 text-faint">
          #
        </Text>
        <Text className="flex-[1.4] font-sans-semibold text-xs leading-4 tracking-[0.6px] text-faint uppercase">
          Title
        </Text>
        <Text className="flex-1 font-sans-semibold text-xs leading-4 tracking-[0.6px] text-faint uppercase max-sm:hidden">
          Plays
        </Text>
        <View className="items-end pr-1 min-[360px]:w-[72px]">
          <Icon name="clock" title="Length" className="size-4 text-faint" />
        </View>
      </View>
      <View className="mt-2 gap-0.5">
        {tracks.map((t, i) => (
          <Appear key={t.id} delay={i * 50}>
            <TrackRow
              track={t}
              n={i + 1}
              current={player.index === i}
              playing={player.playing}
              onPlay={() => player.select(i)}
            />
          </Appear>
        ))}
      </View>
    </View>
  );
});
