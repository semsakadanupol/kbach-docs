import { Text, View } from 'react-native';
import { Marquee } from './Marquee';

const NEWS = [
  'May 14–16, 2027',
  'Lisbon, Portugal',
  '60 speakers',
  '3 stages',
  'Early bird ends March 1',
];

/** The news running past at the top. */
export function Ticker() {
  return (
    <View className="bg-volt py-2">
      <Marquee seconds={24}>
        <View className="flex-row gap-10 pr-10">
          {NEWS.map((n) => (
            <View key={n} className="flex-row gap-10">
              <Text className="label font-mono-semibold text-black">{n}</Text>
              <Text aria-hidden className="label text-black">
                ✺
              </Text>
            </View>
          ))}
        </View>
      </Marquee>
    </View>
  );
}
