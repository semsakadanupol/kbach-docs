import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Tone } from '../lib/recipes';

/** A recipe's picture: its emoji on a plate, in its tone's color, with a soft ring around it. */
export function Dish({ emoji, tone, size }: { emoji: string; tone: Tone; size: 'sm' | 'lg' }) {
  return (
    <View
      className={clsx(
        'items-center justify-center overflow-hidden',
        size === 'lg' ? 'h-56 rounded-[36px]' : 'size-20 rounded-3xl',
        tone === 'tomato' && 'bg-orange-2 dark:bg-orange-11',
        tone === 'basil' && 'bg-green-2 dark:bg-green-11',
        tone === 'saffron' && 'bg-amber-2 dark:bg-amber-11',
        tone === 'berry' && 'bg-pink-2 dark:bg-pink-11',
        tone === 'ocean' && 'bg-sky-2 dark:bg-sky-11',
      )}
    >
      <View
        className={clsx(
          'absolute rounded-full bg-white/50 dark:bg-white/8',
          size === 'lg' ? 'size-44' : 'size-14',
        )}
      />
      <Text className={size === 'lg' ? 'text-[96px] leading-[116px]' : 'text-4xl leading-[44px]'}>
        {emoji}
      </Text>
    </View>
  );
}
