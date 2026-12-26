import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { money } from '../lib/money';

/** Hello, and the total: tap the eye to hide it from people looking over your shoulder. */
export function BalanceHeader({ total }: { total: number }) {
  const [hidden, setHidden] = useState(false);
  return (
    <View className="px-5">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="size-11 items-center justify-center rounded-full bg-amber-4">
            <Text className="font-extrabold text-amber-11">SK</Text>
          </View>
          <View>
            <Text className="text-xs font-semibold text-dim">Good morning</Text>
            <Text className="text-base font-extrabold text-ink">Sam Kim</Text>
          </View>
        </View>
        <View className="size-11 items-center justify-center rounded-full bg-panel">
          <Icon name="bell" title="Notifications" className="size-[22px] text-ink" />
          <View className="absolute top-2.5 right-3 size-2 rounded-full border border-panel bg-rose-5" />
        </View>
      </View>

      <Text className="mt-8 text-sm font-semibold text-dim">Total balance</Text>
      <View className="mt-1 flex-row items-center gap-3">
        <Text className="text-[40px] font-extrabold tracking-tight text-ink">
          {hidden ? '$ ••••••' : money(total)}
        </Text>
        <Pressable
          onPress={() => setHidden((h) => !h)}
          aria-label={hidden ? 'Show balance' : 'Hide balance'}
          className="size-11 items-center justify-center rounded-full bg-hush active:opacity-60"
        >
          <Icon name={hidden ? 'eye-off' : 'eye'} className="size-5 text-ink" />
        </Pressable>
      </View>
      <View className="mt-2 flex-row items-center gap-1.5">
        <View className="flex-row items-center gap-1 rounded-full bg-mint/15 px-2 py-0.5">
          <Icon name="trending-up" className="size-3.5 text-mint" />
          <Text className="text-xs font-extrabold text-mint">4.2%</Text>
        </View>
        <Text className="text-xs font-semibold text-dim">this month</Text>
      </View>
    </View>
  );
}
