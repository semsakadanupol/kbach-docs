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
            <Text className="font-sans-heavy text-base leading-6 text-amber-11">SK</Text>
          </View>
          <View>
            <Text className="small">Good morning</Text>
            <Text className="font-sans-heavy text-base leading-6 text-ink">Sam Kim</Text>
          </View>
        </View>
        <Pressable
          aria-label="Notifications"
          className="size-11 items-center justify-center rounded-full bg-panel active:scale-95"
        >
          <Icon name="bell" className="size-[22px] text-ink" />
          <View className="absolute top-2 right-2.5 size-3 rounded-full border-2 border-panel bg-rose-5" />
        </Pressable>
      </View>

      <Text className="mt-8 font-sans text-sm leading-5 text-dim">Total balance</Text>
      <View className="mt-1 flex-row items-center gap-3">
        <Text className="font-sans-heavy text-[40px] leading-[50px] tracking-[-1px] text-ink">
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
          <Text className="font-sans-heavy text-xs leading-4 text-mint">4.2%</Text>
        </View>
        <Text className="small">this month</Text>
      </View>
    </View>
  );
}
