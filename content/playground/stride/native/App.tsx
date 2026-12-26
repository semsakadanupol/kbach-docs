import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/outfit';
import { GOAL, TODAY, WORKOUTS, fmt } from './lib/data';
import { ActivityRing } from './components/ActivityRing';
import { StatPill } from './components/StatPill';
import { WeekChart } from './components/WeekChart';
import { WorkoutCard } from './components/WorkoutCard';
import { HeartTile } from './components/HeartTile';
import { TabBar } from './components/TabBar';

// Stride: a fitness app's Today screen. Each part is a component in components/, the numbers are
// in lib/data.ts. Colors like bg-screen and text-dim, and the fonts, come from kbach.config.js; the
// colors follow the phone's dark mode by themselves; tile and caption are its compose names.
// The app draws under the status bar and the home bar: SafeAreaView keeps the screen clear of the
// status bar and the camera, and the tabs read the insets themselves (try rotating the phone).
export default function App() {
  const [ready] = useFonts({
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });
  return (
    <SafeAreaProvider>
      <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-screen">
        {ready && <Today />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

/** The screen's column at most (max-w-2xl), and its padding. */
const COLUMN = 672;
const PADDING = 20;

function Today() {
  const { width } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  // from the column's content to the screen's side, where the workouts' row runs to
  const beside = Math.max(0, (width - left - right - COLUMN) / 2) + PADDING;
  return (
    <>
      <ScrollView>
        <View className="w-full max-w-2xl self-center px-5 pt-6 pb-36">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="caption">Tuesday, Dec 24</Text>
              <Text className="mt-1 font-sans-heavy text-3xl leading-9 text-ink">Morning, Ana</Text>
            </View>
            <View className="size-12 items-center justify-center rounded-full bg-orange-4">
              <Text className="font-sans-heavy text-lg leading-7 text-orange-12">A</Text>
            </View>
          </View>

          <View className="mt-6 gap-4">
            {/* the day's ring, on a card that stays dark */}
            <View className="items-center rounded-[32px] bg-night p-6 shadow-xl">
              <ActivityRing progress={TODAY.steps / GOAL.steps}>
                <Text className="font-sans-heavy text-4xl leading-10 text-white">
                  {fmt(TODAY.steps)}
                </Text>
                <Text className="font-sans text-xs leading-4 text-white/50">
                  of {fmt(GOAL.steps)} steps
                </Text>
              </ActivityRing>
              <View className="mt-6 w-full flex-row gap-2">
                <StatPill value={String(TODAY.calories)} unit="kcal" />
                <StatPill value={String(TODAY.km)} unit="km" />
                <StatPill value={String(TODAY.minutes)} unit="active min" />
              </View>
            </View>
            <WeekChart />
            <HeartTile bpm={TODAY.heart} />
          </View>

          <View className="mt-8 flex-row items-center justify-between">
            <Text className="font-sans-heavy text-xl leading-7 text-ink">Start a workout</Text>
            <Pressable className="h-11 min-w-11 items-end justify-center active:opacity-60">
              <Text className="font-sans-bold text-sm leading-5 text-dim">See all</Text>
            </Pressable>
          </View>
          {/* a row that scrolls past the screen's edges */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginHorizontal: -beside }}
            className="mt-2"
          >
            <View style={{ paddingHorizontal: beside }} className="flex-row gap-3 pb-4">
              {WORKOUTS.map((w) => (
                <WorkoutCard key={w.title} {...w} />
              ))}
            </View>
          </ScrollView>
        </View>
      </ScrollView>
      <TabBar />
    </>
  );
}
