import { Pressable, ScrollView, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { CATEGORIES } from '../lib/recipes';

/** The categories, in a row that scrolls sideways; the picked one is filled. */
export function CategoryChips({
  value,
  onChange,
}: {
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View className="flex-row gap-2 px-5">
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            aria-pressed={c === value}
            className={clsx('chip', c === value ? 'bg-ink' : 'bg-plate active:(scale-95 bg-crumb)')}
          >
            <Text
              className={clsx(
                'font-sans-bold text-sm leading-5',
                c === value ? 'text-cream' : 'text-ink',
              )}
            >
              {c}
            </Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
