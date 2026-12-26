import { Text, View } from 'react-native';
import { STEPS } from '../data/studio';

/** How the studio works, in three steps with big numerals, on the page's opposite color. */
export function Approach() {
  return (
    <View className="border-y border-seam bg-ink px-6 py-24">
      <Text className="kicker">Approach</Text>
      <View className="mt-10 gap-12">
        {STEPS.map((s, i) => (
          <View key={s.title} className="border-t border-bone/20 pt-6">
            <Text className="font-serif-light-italic text-7xl leading-[72px] text-clay">
              0{i + 1}
            </Text>
            <Text className="mt-4 font-sans-semibold text-xl leading-7 text-bone">{s.title}</Text>
            <Text className="mt-2 font-sans text-base leading-[26px] text-bone/60">{s.text}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
