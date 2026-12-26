import { useEffect, useState } from 'react';
import { Animated, Easing, Linking, Platform, Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { Column } from './Column';

/** The venue: what it is, over a map drawn with lines, with a pin that pulses. */
export function Venue() {
  return (
    <Column className="pb-24">
      <View className="overflow-hidden rounded-3xl border border-rule bg-card">
        <View className="p-8">
          <Text className="label">Venue</Text>
          <Text className="-mb-3 font-display text-5xl leading-[72px] text-ink uppercase">
            LX Factory,
          </Text>
          <Text className="-mt-3 -mb-3 font-display text-5xl leading-[72px] text-ink uppercase">
            Lisbon
          </Text>
          <Text className="mt-4 font-sans text-base leading-6 text-dim">
            An old printing works under the bridge, ten minutes from the center by tram 15.
          </Text>
          <Pressable
            onPress={() => Linking.openURL('https://www.openstreetmap.org/#map=17/38.7033/-9.1784')}
            className="mt-8 h-12 flex-row items-center gap-2 self-start rounded-full bg-volt px-6 active:scale-95"
          >
            <Text className="font-sans-semibold text-base leading-6 text-black">
              Plan your trip
            </Text>
            <Icon name="arrow-up-right" className="size-4 text-black" />
          </Pressable>
        </View>
        <Map />
      </View>
    </Column>
  );
}

const LINES = Array.from({ length: 21 }, (_, i) => i * 32);

function Map() {
  return (
    <View className="h-72 overflow-hidden">
      {LINES.map((at) => (
        <View
          key={'x' + at}
          style={{ left: at }}
          className="absolute inset-y-0 w-px bg-[#7f7f7f]/15"
        />
      ))}
      {LINES.slice(0, 9).map((at) => (
        <View
          key={'y' + at}
          style={{ top: at }}
          className="absolute inset-x-0 h-px bg-[#7f7f7f]/15"
        />
      ))}
      <View className="absolute -inset-x-2 top-[62%] h-10 -rotate-6 bg-sky-5/25" />
      <View className="absolute -inset-y-2 left-[30%] w-3 rotate-12 bg-ink/10" />
      <View className="absolute top-[40%] left-[48%] size-8">
        <Ping />
        <View className="size-8 items-center justify-center rounded-full border-2 border-black bg-volt">
          <Text className="text-sm leading-5 text-black">✺</Text>
        </View>
      </View>
      <Text className="label absolute bottom-4 left-4">38.70° N, 9.18° W</Text>
    </View>
  );
}

/** A ring that grows out of the pin and fades, once a second. */
function Ping() {
  const [at] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const ping = Animated.loop(
      Animated.timing(at, {
        toValue: 1,
        duration: 1000,
        easing: Easing.bezier(0, 0, 0.2, 1),
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    ping.start();
    return () => ping.stop();
  }, [at]);
  return (
    <Animated.View
      style={{
        opacity: at.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 0, 0] }),
        transform: [{ scale: at.interpolate({ inputRange: [0, 1], outputRange: [1, 2] }) }],
      }}
      className="absolute -inset-3 rounded-full bg-volt/60"
    />
  );
}
