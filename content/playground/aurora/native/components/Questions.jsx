import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { QUESTIONS } from '../lib/content';

/** Questions, one open at a time; the open one's plus turns into a cross. */
export function Questions() {
  const [open, setOpen] = useState(0);
  return (
    <View className="px-5 py-20">
      <Text className="title text-center">Questions</Text>
      <View className="mt-10 border-b border-edge">
        {QUESTIONS.map(({ q, a }, i) => (
          <View key={q} className="border-t border-edge py-3">
            <Pressable
              onPress={() => setOpen((o) => (o === i ? -1 : i))}
              aria-expanded={open === i}
              className="min-h-14 flex-row items-center justify-between gap-4 active:opacity-60"
            >
              <Text className="flex-1 font-sans-medium text-lg leading-7 text-ink">{q}</Text>
              <Text
                className={clsx(
                  'font-sans text-2xl leading-8 text-soft',
                  open === i && 'rotate-45',
                )}
              >
                +
              </Text>
            </Pressable>
            {open === i && (
              <Text className="mt-3 font-sans text-base leading-[26px] text-soft">{a}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}
