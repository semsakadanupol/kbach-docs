import { Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import type { Speaker } from '../data/speakers';

/** A speaker. The portrait is their initials, bigger than the card, on a color field. */
export function SpeakerCard({ speaker }: { speaker: Speaker }) {
  const { name, role, company, talk, tone } = speaker;
  return (
    <View>
      <View
        className={clsx(
          'aspect-[4/5] overflow-hidden rounded-2xl',
          tone === 'volt' && 'bg-volt',
          tone === 'violet' && 'bg-violet-6',
          tone === 'rose' && 'bg-rose-5',
          tone === 'sky' && 'bg-sky-5',
          tone === 'amber' && 'bg-amber-5',
          tone === 'emerald' && 'bg-emerald-6',
        )}
      >
        {/* (its line is as tall as the letters: a phone cuts what's taller than its line) */}
        <Text
          className={clsx(
            'absolute -right-4 -bottom-[84px] font-display text-[176px] leading-[264px] opacity-90',
            tone === 'volt' && 'text-black',
            tone === 'violet' && 'text-violet-1',
            tone === 'rose' && 'text-rose-1',
            tone === 'sky' && 'text-sky-1',
            tone === 'amber' && 'text-amber-12',
            tone === 'emerald' && 'text-emerald-1',
          )}
        >
          {name
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </Text>
        <View className="absolute top-4 left-4 rounded-full bg-black/80 px-2.5 py-1">
          <Text className="label text-white">{company}</Text>
        </View>
        <View className="absolute inset-x-3 bottom-3 rounded-xl bg-black/85 p-3">
          <Text className="label text-volt">Talk</Text>
          <Text className="font-sans text-sm leading-5 text-white">{talk}</Text>
        </View>
      </View>
      <Text className="mt-4 font-sans-semibold text-xl leading-7 tracking-[-0.5px] text-ink">
        {name}
      </Text>
      <Text className="small">{role}</Text>
    </View>
  );
}
