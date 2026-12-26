import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Track } from '../data/schedule';

/** A track's name after its colored dot. */
export function TrackDot({ track }: { track: Track }) {
  return (
    <View className="flex-row items-center gap-2">
      <View
        className={clsx(
          'size-2 rounded-full',
          track === 'design' && 'bg-rose-5',
          track === 'code' && 'bg-sky-5',
          track === 'workshop' && 'bg-volt',
          track === 'break' && 'bg-stone-5',
        )}
      />
      <Text className="label">{track}</Text>
    </View>
  );
}
