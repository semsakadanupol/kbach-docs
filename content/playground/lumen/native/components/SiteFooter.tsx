import { Text, View } from 'react-native';
import Svg, { Text as Letters } from 'react-native-svg';
import { useColors } from '@kbach/react-native';
import { Column } from './Column';

/** Who makes it, and the name again, outlined, cut by the screen's end. */
export function SiteFooter() {
  const rule = useColors().get('rule');
  return (
    <View className="border-t border-rule pt-12">
      <Column className="gap-4">
        <Text className="small">Lumen is made by a small team in Lisbon.</Text>
        <Text className="small font-mono">hello@lumen.example</Text>
      </Column>
      <Svg viewBox="0 0 390 72" className="mt-8 aspect-[390/72] w-full">
        <Letters
          x={195}
          y={86}
          textAnchor="middle"
          fontFamily="Anton_400Regular"
          fontSize={86}
          fill="none"
          stroke={rule}
          strokeWidth={1}
        >
          LUMEN
        </Letters>
      </Svg>
    </View>
  );
}
