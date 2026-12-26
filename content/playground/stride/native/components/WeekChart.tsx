import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { DAY_NAMES, GOAL, WEEK, fmt, scaleOf, type Metric } from '../lib/data';

const HEIGHT = 144;

/** A length that glides to its new value (the bars' heights, the goal line's place). */
function useGlide(value: number) {
  const [at] = useState(() => new Animated.Value(value));
  useEffect(() => {
    Animated.timing(at, {
      toValue: value,
      duration: 500,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false, // (a height: only transforms and opacity can run on the native side)
    }).start();
  }, [at, value]);
  return at;
}

/**
 * The week as bars, against the goal line. Tap a bar to read its day; Steps / Calories switches
 * what they measure, and the bars grow or shrink to it.
 */
export function WeekChart() {
  const [metric, setMetric] = useState<Metric>('steps');
  const [picked, setPicked] = useState(WEEK.length - 1);
  const max = scaleOf(metric);
  const goal = useGlide((GOAL[metric] / max) * HEIGHT);
  return (
    <View className="tile">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="caption">{DAY_NAMES[picked]}</Text>
          <Text className="mt-1 font-sans-heavy text-3xl leading-9 text-ink">
            {fmt(WEEK[picked][metric])}{' '}
            <Text className="font-sans text-base text-dim">
              {metric === 'steps' ? 'steps' : 'kcal'}
            </Text>
          </Text>
        </View>
        <View className="flex-row rounded-full bg-track p-1">
          {(['steps', 'calories'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMetric(m)}
              aria-pressed={metric === m}
              className={clsx('h-11 justify-center rounded-full px-4', metric === m && 'bg-ink')}
            >
              <Text
                className={clsx(
                  'font-sans-bold text-xs leading-4 capitalize',
                  metric === m ? 'text-screen' : 'text-dim',
                )}
              >
                {m}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* (no gaps: each bar's room, all the way to its neighbor, takes the tap) */}
      <View style={{ height: HEIGHT }} className="-mx-1 mt-6 flex-row items-end">
        {/* the goal line */}
        <Animated.View style={{ bottom: goal }} className="absolute inset-x-1 h-px overflow-hidden">
          <View className="h-1 border border-dashed border-dim/50" />
        </Animated.View>
        {WEEK.map((d, i) => (
          <Pressable
            key={i}
            onPress={() => setPicked(i)}
            aria-label={`${DAY_NAMES[i]}: ${fmt(d[metric])}`}
            aria-pressed={i === picked}
            className="h-full flex-1 justify-end px-1"
          >
            <Bar
              height={(d[metric] / max) * HEIGHT}
              tone={i === picked ? 'bg-volt' : d[metric] >= GOAL[metric] ? 'bg-ink' : 'bg-track'}
            />
          </Pressable>
        ))}
      </View>
      <View aria-hidden className="-mx-1 mt-2 flex-row">
        {WEEK.map((d, i) => (
          <Text
            key={i}
            className={clsx(
              'flex-1 text-center font-sans-bold text-xs leading-4',
              i === picked ? 'text-ink' : 'text-dim',
            )}
          >
            {d.day}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** One bar, as slim on a tablet as on a phone. */
function Bar({ height, tone }: { height: number; tone: string }) {
  return (
    <Animated.View
      style={{ height: useGlide(height) }}
      className={clsx('w-full max-w-9 self-center rounded-full', tone)}
    />
  );
}
