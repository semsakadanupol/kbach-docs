import { Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { HEART } from '../lib/data';

/** The heart rate now, and the last hour as thin bars. */
export function HeartTile({ bpm }: { bpm: number }) {
  const max = Math.max(...HEART);
  const min = Math.min(...HEART);
  return (
    <View className="tile flex-row items-center gap-3 min-[360px]:gap-4">
      <View className="size-12 items-center justify-center rounded-2xl bg-rose-5/15">
        <Icon name="heart" variant="solid" animate="beat" className="size-6 text-rose-5" />
      </View>
      <View className="flex-1">
        <Text className="caption">Heart rate</Text>
        <Text className="mt-0.5 font-sans-heavy text-2xl leading-8 text-ink">
          {bpm}
          <Text className="font-sans text-sm text-dim"> bpm</Text>
        </Text>
      </View>
      <View className="h-12 flex-row items-end gap-0.5 min-[360px]:gap-1">
        {HEART.map((v, i) => (
          <View
            key={i}
            style={{ height: 8 + ((v - min) / (max - min)) * 40 }}
            className="w-1 rounded-full min-[360px]:w-1.5 bg-rose-5"
          />
        ))}
      </View>
    </View>
  );
}
