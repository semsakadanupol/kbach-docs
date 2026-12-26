import { ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GOAL, TODAY, WORKOUTS, fmt } from './lib/data';
import { ActivityRing } from './components/ActivityRing';
import { StatPill } from './components/StatPill';
import { WeekChart } from './components/WeekChart';
import { WorkoutCard } from './components/WorkoutCard';
import { HeartTile } from './components/HeartTile';
import { TabBar } from './components/TabBar';

// Stride: a fitness app's Today screen. Each part is a component in components/, the numbers are
// in lib/data.ts. Colors like bg-screen and text-dim come from kbach.config.js and follow the
// phone's dark mode by themselves; tile and caption are its compose names.
// The app draws under the status bar and the home bar: SafeAreaView keeps the screen clear of the
// status bar and the camera, and the tabs read the insets themselves (try rotating the phone).
export default function App() {
  return (
    <SafeAreaProvider>
      <Today />
    </SafeAreaProvider>
  );
}

function Today() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-screen">
      <ScrollView>
        <View className="w-full max-w-2xl gap-4 self-center px-5 pt-4 pb-36">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="caption">Tuesday, Dec 24</Text>
              <Text className="mt-1 text-3xl font-extrabold text-ink">Morning, Ana</Text>
            </View>
            <View className="size-12 items-center justify-center rounded-full bg-orange-4">
              <Text className="text-lg font-extrabold text-white">A</Text>
            </View>
          </View>

          {/* the day's ring, on a card that stays dark */}
          <View className="items-center rounded-[32px] bg-night p-5 shadow-xl">
            <ActivityRing progress={TODAY.steps / GOAL.steps}>
              <Text className="text-4xl font-extrabold text-white">{fmt(TODAY.steps)}</Text>
              <Text className="text-xs font-semibold text-white/50">
                of {fmt(GOAL.steps)} steps
              </Text>
            </ActivityRing>
            <View className="mt-5 w-full flex-row gap-2">
              <StatPill value={String(TODAY.calories)} unit="kcal" />
              <StatPill value={String(TODAY.km)} unit="km" />
              <StatPill value={String(TODAY.minutes)} unit="active min" />
            </View>
          </View>

          <WeekChart />

          <View className="mt-2 flex-row items-end justify-between">
            <Text className="text-xl font-extrabold text-ink">Start a workout</Text>
            <Text className="text-sm font-bold text-dim">See all</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5">
            <View className="flex-row gap-3 px-5">
              {WORKOUTS.map((w) => (
                <WorkoutCard key={w.title} {...w} />
              ))}
            </View>
          </ScrollView>

          <HeartTile bpm={TODAY.heart} />
        </View>
      </ScrollView>
      <TabBar />
    </SafeAreaView>
  );
}
