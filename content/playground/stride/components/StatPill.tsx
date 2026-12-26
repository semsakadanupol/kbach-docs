import { Text, View } from 'react-native';

/** A small number with its unit, on the dark hero card. */
export function StatPill({ value, unit }: { value: string; unit: string }) {
  return (
    <View className="flex-1 items-center rounded-2xl bg-white/8 py-3">
      <Text className="text-lg font-bold text-white">{value}</Text>
      <Text className="mt-0.5 text-[11px] font-medium text-white/50">{unit}</Text>
    </View>
  );
}
