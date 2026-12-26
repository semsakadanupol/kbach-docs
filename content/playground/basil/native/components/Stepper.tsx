import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';

/** − value + between min and max; a button greys out at its end (disabled:). */
export function Stepper({
  value,
  onChange,
  min = 1,
  max = 12,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View className="flex-row items-center rounded-full bg-crumb p-1">
      <Pressable
        disabled={value <= min}
        onPress={() => onChange(value - 1)}
        aria-label="Fewer"
        className="size-11 items-center justify-center rounded-full bg-plate active:scale-90 disabled:opacity-30"
      >
        <Icon name="minus" variant="solid" className="size-[18px] text-ink" />
      </Pressable>
      <Text className="w-10 text-center font-sans-heavy text-base leading-6 text-ink">{value}</Text>
      <Pressable
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
        aria-label="More"
        className="size-11 items-center justify-center rounded-full bg-ink active:scale-90 disabled:opacity-30"
      >
        <Icon name="plus" variant="solid" className="size-[18px] text-cream" />
      </Pressable>
    </View>
  );
}
