import { Text, View } from 'react-native';
import Svg, { Text as Letters } from 'react-native-svg';
import { clsx, useColors } from '@kbach/react-native';

const ROWS = [
  [
    ['60', 'speakers'],
    ['12', 'workshops'],
  ],
  [
    ['1,800', 'people'],
    ['∞', 'pastéis de nata'],
  ],
];

/** The conference in four numbers; the last one in volt, outlined. */
export function Numbers() {
  return (
    <View className="border-y border-rule">
      <View className="w-full max-w-2xl self-center">
        {ROWS.map((row) => (
          <View key={row[0][0]} className="flex-row">
            {row.map(([n, what]) => (
              <View
                key={what}
                className={clsx('flex-1 px-5 py-8', n !== '∞' && 'border-r border-rule')}
              >
                {n === '∞' ? (
                  <Endless />
                ) : (
                  <Text className="-my-[15px] font-display text-6xl leading-[90px] text-ink">
                    {n}
                  </Text>
                )}
                <Text className="label mt-1">{what}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

function Endless() {
  const colors = useColors();
  return (
    <Svg width={60} height={60} viewBox="0 0 60 60" accessibilityLabel="∞">
      <Letters
        x={0}
        y={46}
        fontSize={60}
        fill={colors.get('volt')}
        stroke={colors.get('ink')}
        strokeWidth={1}
      >
        ∞
      </Letters>
    </Svg>
  );
}
