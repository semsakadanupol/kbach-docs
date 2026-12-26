import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { useCountdown } from '../hooks/useCountdown';

/** Each part of the time left in its own tile. A number that changes drops in: its key is itself. */
export function CountDown({ to }: { to: string }) {
  return (
    <View className="flex-row gap-2">
      {useCountdown(to).map(({ unit, value }) => (
        <View
          key={unit}
          className="w-16 items-center overflow-hidden rounded-2xl border border-rule bg-card py-3"
        >
          <Drop key={value} text={value} />
          <Text className="label mt-1">{unit}</Text>
        </View>
      ))}
    </View>
  );
}

function Drop({ text }: { text: string }) {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(at, {
      toValue: 1,
      duration: 400,
      easing: Easing.bezier(0.2, 0.9, 0.3, 1.3),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [at]);
  const translateY = at.interpolate({ inputRange: [0, 1], outputRange: [-11, 0] });
  return (
    <Animated.Text
      style={{ opacity: at, transform: [{ translateY }] }}
      className="-my-1.5 font-display text-3xl leading-[48px] text-ink"
    >
      {text}
    </Animated.Text>
  );
}
