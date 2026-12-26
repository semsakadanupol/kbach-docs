import { Text, View } from 'react-native';
import { clsx, useColors } from '@kbach/react-native';
import { FEATURES } from '../lib/content';
import { FeatureCard } from './FeatureCard';

/** What it does, a card each. Two of them have a picture made of the app's own parts. */
export function Features({ seen }: { seen: boolean }) {
  const [links, instant, secret, command, offline] = FEATURES;
  return (
    <View className="px-5 py-20">
      <Text className="eyebrow">Features</Text>
      <Text className="title mt-3">
        Everything you write,{' '}
        <Text className="font-display-italic tracking-normal">connected.</Text>
      </Text>
      <View className="mt-12 gap-4">
        <FeatureCard feature={links} seen={seen}>
          <LinkedText />
        </FeatureCard>
        <FeatureCard feature={instant} seen={seen} />
        <FeatureCard feature={secret} seen={seen} />
        <FeatureCard feature={command} seen={seen}>
          <CommandMenu />
        </FeatureCard>
        <FeatureCard feature={offline} seen={seen} />
      </View>
    </View>
  );
}

function LinkedText() {
  const colors = useColors();
  const line = (color: string) => ({ textDecorationColor: colors.get(color) });
  return (
    <>
      <View className="mt-8 flex-row flex-wrap gap-2">
        <Tag name="Maya Chen" tone="sky" />
        <Tag name="Lisbon trip" tone="amber" />
        <Tag name="Q3 goals" tone="emerald" />
        <Tag name="Press kit" tone="rose" />
        <Tag name="Podcast" tone="violet" />
      </View>
      <View className="mt-5 rounded-2xl border border-edge bg-canvas/60 p-5">
        <Text className="font-sans text-[15px] leading-6 text-ink">
          Met{' '}
          <Text style={line('sky-5')} className="underline">
            Maya
          </Text>{' '}
          about the{' '}
          <Text style={line('rose-5')} className="underline">
            press kit
          </Text>
          : she wants it before the{' '}
          <Text style={line('amber-5')} className="underline">
            Lisbon trip
          </Text>
          .
        </Text>
      </View>
    </>
  );
}

function Tag({
  name,
  tone,
}: {
  name: string;
  tone: 'sky' | 'amber' | 'emerald' | 'rose' | 'violet';
}) {
  return (
    <View
      className={clsx(
        'rounded-full px-3 py-1',
        tone === 'sky' && 'bg-sky-5/15',
        tone === 'amber' && 'bg-amber-5/15',
        tone === 'emerald' && 'bg-emerald-5/15',
        tone === 'rose' && 'bg-rose-5/15',
        tone === 'violet' && 'bg-violet-5/15',
      )}
    >
      <Text
        className={clsx(
          'font-sans text-sm leading-5',
          tone === 'sky' && 'text-sky-8 dark:text-sky-3',
          tone === 'amber' && 'text-amber-9 dark:text-amber-3',
          tone === 'emerald' && 'text-emerald-8 dark:text-emerald-3',
          tone === 'rose' && 'text-rose-8 dark:text-rose-3',
          tone === 'violet' && 'text-violet-8 dark:text-violet-3',
        )}
      >
        {name}
      </Text>
    </View>
  );
}

function CommandMenu() {
  return (
    <View className="mt-6 rounded-2xl border border-edge bg-canvas p-2 shadow-lg">
      <View className="border-b border-edge px-3 pt-1 pb-3">
        <Text className="font-sans text-sm leading-5 text-soft">⌘K New note from template…</Text>
      </View>
      <View className="mt-1 flex-row items-center justify-between rounded-lg bg-glow/10 px-3 py-2">
        <Text className="font-sans text-sm leading-5 text-glow">Meeting notes</Text>
        <Text className="font-sans text-xs leading-4 text-glow">↵</Text>
      </View>
      <Text className="px-3 py-2 font-sans text-sm leading-5 text-soft">Weekly review</Text>
    </View>
  );
}
