import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Person } from '../lib/board';

/** Faces that overlap; each one's border is the color behind it, which cuts it from the next. */
export function Avatars({ people, size = 'sm' }: { people: Person[]; size?: 'sm' | 'md' }) {
  return (
    <View className="flex-row">
      {people.map((p, i) => (
        <View
          key={p.name}
          aria-label={p.name}
          className={clsx(
            '-m-0.5 items-center justify-center rounded-full border-2 border-sheet',
            size === 'sm' ? 'size-7' : 'size-9',
            i > 0 && '-ml-2',
            p.tone === 'amber' && 'bg-amber-6',
            p.tone === 'sky' && 'bg-sky-6',
            p.tone === 'rose' && 'bg-rose-6',
            p.tone === 'emerald' && 'bg-emerald-6',
            p.tone === 'violet' && 'bg-violet-6',
          )}
        >
          <Text
            className={clsx(
              'font-sans-semibold text-white',
              size === 'sm' ? 'text-[10px] leading-4' : 'text-xs leading-4',
            )}
          >
            {p.initials}
          </Text>
        </View>
      ))}
    </View>
  );
}
