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
        tone === 'orange' && 'bg-orange-4',
        tone === 'sky' && 'bg-sky-4',
        tone === 'violet' && 'bg-violet-4',
      )}
    >
      {/* a big soft circle in the corner, for depth */}
      <View className="absolute -top-8 -right-8 size-28 rounded-full bg-white/25" />
      <Text className="text-4xl leading-10">{emoji}</Text>
      <View>
        <Text className="font-sans-heavy text-base leading-6 text-black">{title}</Text>
        <Text className="mt-0.5 font-sans text-xs leading-4 text-black/70">{detail}</Text>
      </View>
    </Pressable>
  );
}
