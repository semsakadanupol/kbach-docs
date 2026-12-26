import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { ACTIVITY } from '../lib/data';
import { money } from '../lib/money';

/** Recent payments, a group per day; money in is green. */
export function ActivityList() {
  return (
    <View className="gap-5 px-5">
      <View className="flex-row items-end justify-between">
        <Text className="heading">Activity</Text>
        <Text className="text-sm font-bold text-mint">See all</Text>
      </View>
      {ACTIVITY.map((group) => (
        <View key={group.title} className="gap-1">
          <Text className="mb-1 text-xs font-bold tracking-widest text-dim uppercase">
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
                  <Text className="text-xl">{p.emoji}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-[15px] font-bold text-ink">{p.name}</Text>
                  <Text className="text-xs font-semibold text-dim">{p.detail}</Text>
                </View>
                <Text
                  className={clsx(
                    'text-[15px] font-extrabold',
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
