import { Pressable, Text, View } from 'react-native';
import { Icon } from '@kbach/icons/react-native';
import { Light } from './Light';

/** One more way in, at the end, with lights drifting inside the card. */
export function LastCall({ go }: { go: (part: string) => void }) {
  return (
    <View className="px-5 pb-24">
      <View className="items-center overflow-hidden rounded-[40px] bg-mauve-12 px-6 py-20 dark:bg-panel">
        <Light
          id="call-violet"
          color="violet-6"
          opacity={0.6}
          seconds={16}
          className="-top-[180px] -left-[160px] h-[420px] w-[420px]"
        />
        <Light
          id="call-fuchsia"
          color="fuchsia-6"
          opacity={0.6}
          seconds={16}
          className="-top-[170px] -left-[10px] h-[400px] w-[380px]"
        />
        <Light
          id="call-amber"
          color="amber-5"
          opacity={0.35}
          seconds={16}
          className="-top-[180px] -right-[180px] h-[420px] w-[380px]"
        />
        <Text className="title text-center text-white">
          Your next idea is{' '}
          <Text className="font-display-italic tracking-normal">already linked.</Text>
        </Text>
        <Pressable
          onPress={() => go('pricing')}
          className="btn mt-10 bg-white px-6 active:scale-95"
        >
          <Text className="btn-text text-mauve-12">Start writing free</Text>
          <Icon name="arrow-right" className="size-3.5 text-mauve-12" />
        </Pressable>
      </View>
    </View>
  );
}

export function SiteFooter() {
  return (
    <View className="items-center gap-1 border-t border-edge px-5 py-8">
      <Text className="text-center font-sans text-sm leading-5 text-soft">
        {'© 2027 Aurora Labs. Made for\npeople who think in writing.'}
      </Text>
      <View className="flex-row">
        {['Privacy', 'Changelog', 'Careers'].map((l) => (
          <Pressable key={l} className="h-11 justify-center px-3 active:opacity-60">
            <Text className="font-sans text-sm leading-5 text-soft">{l}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
