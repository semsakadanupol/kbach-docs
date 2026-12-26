import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Tone } from '../lib/data';

/** A workout to start, in its own color. It sinks a little while pressed. */
export function WorkoutCard({
  title,
  detail,
  emoji,
  tone,
}: {
  title: string;
  detail: string;
  emoji: string;
  tone: Tone;
}) {
  return (
    <Pressable
      className={clsx(
        'h-44 w-40 justify-between overflow-hidden rounded-3xl p-4 active:scale-95',
        tone === 'volt' && 'bg-volt',
        tone === 'orange' && 'bg-orange-5',
        tone === 'sky' && 'bg-sky-5',
        tone === 'violet' && 'bg-violet-5',
      )}
    >
      {/* a big soft circle in the corner, for depth */}
      <View className="absolute -top-8 -right-8 size-28 rounded-full bg-white/25" />
      <Text className="text-4xl">{emoji}</Text>
      <View>
        <Text
          className={clsx(
            'text-base font-extrabold',
            tone === 'volt' ? 'text-night' : 'text-white',
          )}
        >
          {title}
        </Text>
        <Text
          className={clsx(
            'mt-0.5 text-xs font-semibold',
            tone === 'volt' ? 'text-night/60' : 'text-white/75',
          )}
        >
          {detail}
        </Text>
      </View>
    </Pressable>
  );
}
