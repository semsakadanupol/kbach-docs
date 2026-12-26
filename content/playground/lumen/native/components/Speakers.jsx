import { Text, View } from 'react-native';
import { SPEAKERS } from '../data/speakers';
import { Appear } from './Appear';
import { Column } from './Column';
import { SpeakerCard } from './SpeakerCard';

/** The speakers, two in a row, one after another. */
export function Speakers() {
  const rows = [0, 2, 4].map((i) => SPEAKERS.slice(i, i + 2));
  return (
    <Column className="py-[81px]">
      <Text className="title">Speakers</Text>
      <View className="mt-[33px] gap-10">
        {rows.map((row, r) => (
          <View key={r} className="flex-row gap-5">
            {row.map((s, i) => (
              <Appear key={s.name} delay={(r * 2 + i) * 75} className="flex-1">
                <SpeakerCard speaker={s} />
              </Appear>
            ))}
          </View>
        ))}
      </View>
    </Column>
  );
}
