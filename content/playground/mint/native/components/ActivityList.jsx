import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { ACTIVITY } from '../lib/data';
import { money } from '../lib/money';

/** Recent payments, a group per day; money in is green. */
export function ActivityList() {
  return (
    <View className="gap-5 px-5">
      <View className="flex-row items-center justify-between">
        <Text className="heading">Activity</Text>
        <Pressable className="h-11 justify-center active:opacity-60">
          <Text className="font-sans-bold text-sm leading-5 text-mint">See all</Text>
        </Pressable>
      </View>
      {ACTIVITY.map((group) => (
        <View key={group.title}>
          <Text className="mb-2 font-sans-bold text-xs leading-4 tracking-[1.2px] text-dim uppercase">
            {group.title}
          </Text>
          <View className="rounded-3xl bg-panel px-4 py-1">
            {group.data.map((p, i) => (
              <View
                key={p.id}
                className={clsx(
                  'flex-row items-center gap-3 py-3',
                  i > 0 && 'border-t border-hush',
                )}
              >
                <View className="size-11 items-center justify-center rounded-2xl bg-hush">
                  <Text className="text-xl leading-7">{p.emoji}</Text>
                </View>
                <View className="flex-1">
                  <Text
                    numberOfLines={1}
                    className="font-sans-bold text-[15px] leading-[22px] text-ink"
                  >
                    {p.name}
                  </Text>
                  <Text numberOfLines={1} className="small">
                    {p.detail}
                  </Text>
                </View>
                <Text
                  className={clsx(
                    'font-sans-heavy text-[15px] leading-[22px]',
                    p.amount > 0 ? 'text-mint' : 'text-ink',
                  )}
                >
                  {money(p.amount, true)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
