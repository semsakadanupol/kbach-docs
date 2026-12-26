import { Text, View } from 'react-native';
import Svg, { Text as Letters } from 'react-native-svg';
import { useColors } from '@kbach/react-native';
import { Appear } from './Appear';
import { Column } from './Column';
import { CountDown } from './CountDown';

/** The name as big as the screen allows, the year only outlined, and the time left. */
export function Hero() {
  return (
    <Column className="pt-10 pb-20">
      <Appear from={0}>
        <Text className="label">Design · Code · The space between</Text>
      </Appear>
      <View accessible aria-label="Lumen Twenty 27" className="mt-4">
        <Appear>
          <Line text="LUMEN" />
        </Appear>
        <Appear delay={150} className="mt-[-2%]">
          <Line text="TWENTY 27" outlined />
        </Appear>
      </View>
      <Appear delay={300} className="mt-10">
        <Text className="font-sans text-xl leading-7 text-ink">
          Three days by the river with the people who draw the web and the people who build it.
          Talks, workshops and long lunches.
        </Text>
      </Appear>
      <Appear delay={500} className="mt-8">
        <CountDown to="2027-05-14T09:00:00+01:00" />
      </Appear>
    </Column>
  );
}

/** A line of the name, drawn: the letters keep their share of the width on any screen. */
function Line({ text, outlined }: { text: string; outlined?: boolean }) {
  const ink = useColors().get('ink');
  return (
    <Svg viewBox="0 0 350 73" className="aspect-[350/73] w-full">
      <Letters
        x={0}
        y={71}
        fontFamily="Anton_400Regular"
        fontSize={80}
        letterSpacing={-2}
        fill={outlined ? 'none' : ink}
        stroke={outlined ? ink : 'none'}
        strokeWidth={2}
      >
        {text}
      </Letters>
    </Svg>
  );
}
