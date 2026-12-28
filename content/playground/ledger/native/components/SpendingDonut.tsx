import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { clsx, useColors } from '@kbach/react-native';
import type { Category } from '../lib/data';
import { formatMoney } from '../lib/format';
import { toneFill } from '../lib/tones';

const R = 70;
const CIRCLE = 2 * Math.PI * R;

/** Where the money went: a ring of arcs, one per category. A tap on a category lifts its arc. */
export function SpendingDonut({ categories }: { categories: Category[] }) {
  const colors = useColors();
  const [active, setActive] = useState<string | null>(null);
  const total = categories.reduce((sum, c) => sum + c.amount, 0);
  // each arc starts where the ones before it end
  const lengthOf = (c: Category) => (c.amount / total) * CIRCLE;
  const arcs = categories.map((c, i) => ({
    ...c,
    length: lengthOf(c),
    offset: categories.slice(0, i).reduce((sum, b) => sum + lengthOf(b), 0),
  }));
  const focus = categories.find((c) => c.name === active);

  return (
    <View className="card p-5 sm:p-6 xl:w-[32.3%]">
      <Text className="caption">Spending this month</Text>
      <View className="my-6 size-48 items-center justify-center self-center">
        {/* (turned back a quarter: a circle starts at its right side, the first arc at the top) */}
        <View style={{ transform: [{ rotate: '-90deg' }] }} className="absolute inset-0">
          <Svg viewBox="0 0 180 180" className="size-full">
            {arcs.map((a) => (
              <Circle
                key={a.name}
                cx={90}
                cy={90}
                r={R}
                fill="none"
                stroke={colors.get(a.tone + '-5')}
                strokeWidth={active === a.name ? 22 : 16}
                strokeDasharray={`${Math.max(0, a.length - 3)} ${CIRCLE}`}
                strokeDashoffset={-a.offset}
                opacity={active && active !== a.name ? 0.25 : 1}
              />
            ))}
          </Svg>
        </View>
        <Text className="small">{focus ? focus.name : 'Total'}</Text>
        <Text className="font-mono-medium text-xl leading-7 text-ink">
          {formatMoney(focus ? focus.amount : total, true)}
        </Text>
      </View>
      <View className="mt-auto gap-1">
        {categories.map((c) => (
          <Pressable
            key={c.name}
            onPress={() => setActive((a) => (a === c.name ? null : c.name))}
            aria-pressed={active === c.name}
            className={clsx(
              'h-11 flex-row items-center gap-3 rounded-lg px-2 active:bg-raised',
              active === c.name && 'bg-raised',
            )}
          >
            <View className={clsx('size-2.5 rounded-full', toneFill(c.tone))} />
            <Text className="flex-1 font-sans text-sm leading-5 text-ink">{c.name}</Text>
            <Text className="font-mono text-sm leading-5 text-muted">
              {Math.round((c.amount / total) * 100)}%
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
