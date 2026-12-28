import { Text, View, useWindowDimensions } from 'react-native';
import { STEPS } from '../data/studio';

/** How the studio works, in three steps with big numerals, on the page's opposite color. */
export function Approach() {
  const phone = useWindowDimensions().width < 640;
  return (
    <View className="px-6 py-24">
      <Text className="title text-bone">
        {phone ? 'Slowly, and\non purpose' : 'Slowly, and on purpose'}
      </Text>
      <View className="mt-12 gap-12 md:flex-row">
        {STEPS.map((s, i) => (
          <View key={s.title} className="border-t border-bone/20 pt-6 md:flex-1">
            <Text className="font-serif-light-italic text-7xl leading-[72px] text-ember">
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
