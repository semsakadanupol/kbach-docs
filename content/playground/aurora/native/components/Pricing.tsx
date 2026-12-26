import { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { PLANS } from '../lib/content';
import { PriceCard } from './PriceCard';

/** The plans, with a Monthly / Yearly switch over them. */
export function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <View className="px-5 py-24">
      <Text className="eyebrow text-center">Pricing</Text>
      <Text className="title mt-3 text-center">
        Simple, <Text className="font-display-italic tracking-normal">like a notebook.</Text>
      </Text>
      <Pressable
        role="switch"
        aria-checked={yearly}
        aria-label="Pay yearly"
        onPress={() => setYearly((y) => !y)}
        className="mt-8 h-11 flex-row items-center gap-3 self-center"
      >
        <Text className="font-sans-medium text-sm leading-5 text-soft">Monthly</Text>
        <Switch on={yearly} />
        <Text className="font-sans-medium text-sm leading-5 text-soft">Yearly</Text>
        <View className="rounded-full bg-emerald-5/15 px-2 py-0.5">
          <Text className="font-sans-semibold text-xs leading-4 text-emerald-8 dark:text-emerald-4">
            2 months free
          </Text>
        </View>
      </Pressable>
      <View className="mt-14 gap-5">
        {PLANS.map((p) => (
          <PriceCard key={p.name} plan={p} yearly={yearly} />
        ))}
      </View>
    </View>
  );
}

/** The switch itself: its knob slides over. */
function Switch({ on }: { on: boolean }) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(at, {
      toValue: on ? 20 : 0,
      duration: 150,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [at, on]);
  return (
    <View className={clsx('h-7 w-12 rounded-full p-1', on ? 'bg-glow' : 'bg-ink/15')}>
      <Animated.View
        style={{ transform: [{ translateX: at }] }}
        className="size-5 rounded-full bg-white shadow-sm"
      />
    </View>
  );
}
