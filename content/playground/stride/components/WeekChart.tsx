import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { GOAL, WEEK, fmt, type Metric } from '../lib/data';

const HEIGHT = 120;

/**
 * The week as bars, tallest at the goal line or above. Tap a bar to read its day; Steps /
 * Calories switches what they measure. Every button is at least 44 tall, a finger's size.
 */
export function WeekChart() {
  const [metric, setMetric] = useState<Metric>('steps');
  const [picked, setPicked] = useState(WEEK.length - 1);
  const max = Math.max(GOAL[metric], ...WEEK.map((d) => d[metric])) * 1.1;
  const day = WEEK[picked];
  return (
    <View className="tile">
      <View className="flex-row items-start justify-between">
        <View>
          <Text className="caption">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'][picked]}
          </Text>
          <Text className="mt-1 text-3xl font-extrabold text-ink">
            {fmt(day[metric])}
            <Text className="text-base font-semibold text-dim">
              {' '}
              {metric === 'steps' ? 'steps' : 'kcal'}
            </Text>
          </Text>
        </View>
        <View className="flex-row rounded-full bg-track p-1">
          {(['steps', 'calories'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setMetric(m)}
              className={clsx('h-11 justify-center rounded-full px-4', metric === m && 'bg-ink')}
            >
              <Text
                className={clsx(
                  'text-xs font-bold capitalize',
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
      <View style={{ height: HEIGHT }} className="mt-6 -mx-1 flex-row items-end">
        {/* the goal line */}
        <View
          style={{ bottom: (GOAL[metric] / max) * HEIGHT }}
          className="absolute inset-x-0 border-t border-dashed border-dim/50"
        />
        {WEEK.map((d, i) => (
          <Pressable
            key={i}
            onPress={() => setPicked(i)}
            className="h-full flex-1 justify-end px-1"
          >
            {/* (as slim on a tablet as on a phone) */}
            <View
              style={{ height: Math.max(8, (d[metric] / max) * HEIGHT) }}
              className={clsx(
                'w-full max-w-9 self-center rounded-full',
                i === picked ? 'bg-volt' : d[metric] >= GOAL[metric] ? 'bg-ink' : 'bg-track',
              )}
            />
          </Pressable>
        ))}
      </View>
      <View className="mt-2 -mx-1 flex-row">
        {WEEK.map((d, i) => (
          <Text
            key={i}
            className={clsx(
              'flex-1 text-center text-xs font-bold',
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
