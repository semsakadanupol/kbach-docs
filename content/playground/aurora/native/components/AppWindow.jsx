import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from '@kbach/react-native';
import { LINES } from '../lib/content';
import { useTypewriter } from '../hooks/useTypewriter';
import { Appear } from './Appear';
import { Light } from './Light';

/** The app's window, in its own glow, with a note Aurora is finishing. */
export function AppWindow() {
  return (
    <Appear delay={500} className="px-5 pb-28">
      {/* (cut at the screen's sides, with room above and below to drift in) */}
      <View pointerEvents="none" className="absolute inset-x-0 -top-40 -bottom-40 overflow-hidden">
        <View className="absolute inset-x-0 top-40 bottom-40">
          <Light
            id="window-violet"
            color="violet-5"
            opacity={0.5}
            className="top-0 left-[-25%] h-[110%] w-[95%]"
          />
          <Light
            id="window-fuchsia"
            color="fuchsia-5"
            opacity={0.4}
            className="top-[8%] left-[15%] h-[105%] w-[85%]"
          />
          <Light
            id="window-amber"
            color="amber-4"
            opacity={0.4}
            className="top-0 right-[-25%] h-[110%] w-[85%]"
          />
        </View>
      </View>
      <View className="overflow-hidden rounded-2xl border border-edge bg-panel/80">
        <View className="flex-row items-center gap-2 border-b border-edge px-4 py-3">
          <View className="size-3 rounded-full bg-rose-5" />
          <View className="size-3 rounded-full bg-amber-5" />
          <View className="size-3 rounded-full bg-emerald-5" />
          <View className="mx-auto rounded-md bg-ink/5 px-3 py-0.5">
            <Text className="font-sans text-xs leading-4 text-soft">Launch plan · Aurora</Text>
          </View>
        </View>
        <Note />
      </View>
    </Appear>
  );
}

/** The note, with Aurora's sentence typing itself. A tap on Tab keeps the sentence. */
function Note() {
  const typed = useTypewriter(LINES);
  const [kept, setKept] = useState(false);
  return (
    <View className="min-h-[352px] p-6">
      <Text className="font-sans text-xs leading-4 text-soft">Edited just now · 4 links</Text>
      <Text className="mt-2 font-display text-4xl leading-10 text-ink">Launch plan</Text>
      <Text className="mt-4 min-h-[130px] font-sans text-base leading-[26px] text-soft">
        The beta is stable and the waitlist passed{' '}
        <Text className="bg-sky-5/15 text-sky-7 dark:text-sky-4"> 12,400 </Text>. Theo needs the
        final copy by Friday, <Text className="text-ink">{kept ? LINES[0] : typed}</Text>
        {!kept && <Caret />}
      </Text>
      <Pressable
        onPress={() => setKept((k) => !k)}
        aria-label={kept ? 'Undo' : 'Keep the sentence'}
        className="mt-6 min-h-11 flex-row flex-wrap items-center gap-3 self-start rounded-xl border border-glow/30 bg-glow/5 px-4 py-2.5 active:opacity-70"
      >
        <Text className="font-sans-semibold text-sm leading-5 text-glow">✦ Aurora</Text>
        <Text className="font-sans text-sm leading-5 text-soft">
          {kept ? 'sentence kept' : 'finished your sentence'}
        </Text>
        <View className="rounded-md border border-edge bg-panel px-1.5 py-0.5">
          <Text className="font-sans text-xs leading-4 text-ink">{kept ? 'Undo' : 'Tab'}</Text>
        </View>
      </Pressable>
    </View>
  );
}

/** The blinking line at the end of what's typed. */
function Caret() {
  const [on, setOn] = useState(true);
  useEffect(() => {
    const timer = setInterval(() => setOn((o) => !o), 500);
    return () => clearInterval(timer);
  }, []);
  return <Text className={clsx('text-glow', !on && 'text-transparent')}>▏</Text>;
}
