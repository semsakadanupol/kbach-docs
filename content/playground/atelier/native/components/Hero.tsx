import { Pressable, Text, View } from 'react-native';
import { useColors } from '@kbach/react-native';
import { Icon } from '@kbach/icons/react-native';
import { Appear } from './Appear';
import { Sky } from './Sky';
import { Sun } from './Sun';

/** What the studio does, then its building of the year: an arch against the evening. */
export function Hero({ onWork }: { onWork: () => void }) {
  return (
    <View className="gap-12 px-6 pt-10 pb-24 lg:flex-row lg:items-end">
      <View className="lg:flex-[1.1]">
        <Appear from={0}>
          <Text className="kicker">Architects since 2009</Text>
        </Appear>
        <Appear className="mt-6">
          <Text className="font-serif-light text-[52px] leading-[49px] tracking-[-1.3px] text-ink sm:(text-8xl leading-[91px] tracking-[-2.4px])">
            {'Quiet rooms\nfor '}
            <Text className="font-serif-light-italic text-clay">loud</Text> cities.
          </Text>
        </Appear>
        <Appear delay={150} className="mt-8 max-w-md">
          <Text className="font-sans text-lg leading-[29px] text-ash">
            We design homes, libraries and workplaces from Porto to Oslo: buildings that take their
            light seriously and their owners at their&nbsp;word.
          </Text>
        </Appear>
        <Appear delay={300} className="mt-10 flex-row items-center gap-8">
          <Pressable
            onPress={onWork}
            className="shrink flex-row items-center gap-3 active:opacity-60"
          >
            <View className="size-12 items-center justify-center rounded-full bg-clay">
              <Icon name="arrow-up-right" className="size-5 text-white" />
            </View>
            <Text className="shrink font-sans-semibold text-base leading-6 text-ink">
              See the work
            </Text>
          </Pressable>
          <Figure n={48} what="buildings" />
          <Figure n={11} what="awards" />
        </Appear>
      </View>
      <Appear from={0} delay={200} className="lg:flex-1">
        <ReadingRoom />
      </Appear>
    </View>
  );
}

function Figure({ n, what }: { n: number; what: string }) {
  return (
    <View>
      <Text className="font-serif text-3xl leading-9 text-ink">{n}</Text>
      <Text className="small">{what}</Text>
    </View>
  );
}

function ReadingRoom() {
  const colors = useColors();
  return (
    // the shadow is on a box of its own: one that hides what reaches past it hides its shadow too
    <View
      style={{ shadowColor: colors.get('clay'), shadowOpacity: 0.2 }}
      className="rounded-[32px] bg-seam shadow-2xl"
    >
      <View className="h-[448px] overflow-hidden rounded-[32px] lg:h-[544px]">
        <Sky time="dusk" />
        <Sun color="amber-1/80" blur={2} className="top-[12%] left-[18%] size-24" />
        <View className="absolute bottom-0 left-1/5 h-[72%] w-3/5 rounded-t-full bg-stone-1 shadow-xl" />
        <View className="absolute bottom-0 left-[37%] h-2/5 w-[26%] rounded-t-full bg-stone-10" />
        {/* the ground it stands on is its label */}
        <View className="absolute inset-x-0 bottom-0 h-16 flex-row items-center justify-between gap-4 bg-white px-6 dark:bg-seam">
          <Text className="font-serif text-lg leading-7 text-ink">The Reading Room</Text>
          <Text className="small">Bergen, 2025</Text>
        </View>
      </View>
    </View>
  );
}
