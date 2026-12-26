import { GOAL, TODAY, WORKOUTS, fmt } from './lib/data';
import { ActivityRing } from './components/ActivityRing';
import { StatPill } from './components/StatPill';
import { WeekChart } from './components/WeekChart';
import { WorkoutCard } from './components/WorkoutCard';
import { HeartTile } from './components/HeartTile';
import { TabBar } from './components/TabBar';

// Stride: a fitness app's Today page. Each part is a component in components/, the numbers are in
// lib/data.ts. One column on a phone; on a wide screen the ring stands beside the rest. Colors like
// bg-screen and text-dim come from kbach.config.js and follow dark mode by themselves; tile and
// caption are its compose names.
export default function App() {
  return (
    <div className="min-h-screen px-safe pt-safe">
      <main className="mx-auto max-w-5xl px-5 pt-6 pb-36">
        <header className="flex items-center justify-between">
          <div>
            <p className="caption">Tuesday, Dec 24</p>
            <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">Morning, Ana</h1>
          </div>
          <span className="grid size-12 place-items-center rounded-full bg-orange-4 text-lg font-extrabold text-orange-12">
            A
          </span>
        </header>

        <div className="mt-6 grid gap-4 lg:grid-cols-[22rem_1fr]">
          {/* the day's ring, on a card that stays dark */}
          <section className="flex flex-col items-center justify-center rounded-[32px] bg-night p-6 text-white shadow-xl">
            <ActivityRing progress={TODAY.steps / GOAL.steps}>
              <p className="text-4xl font-extrabold tabular-nums">{fmt(TODAY.steps)}</p>
              <p className="text-xs font-semibold text-white/50">of {fmt(GOAL.steps)} steps</p>
            </ActivityRing>
            <dl className="mt-6 mb-0 grid w-full grid-cols-3 gap-2">
              <StatPill value={String(TODAY.calories)} unit="kcal" />
              <StatPill value={String(TODAY.km)} unit="km" />
              <StatPill value={String(TODAY.minutes)} unit="active min" />
            </dl>
          </section>
          <div className="grid min-w-0 gap-4">
            <WeekChart />
            <HeartTile bpm={TODAY.heart} />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Start a workout</h2>
          <a
            href="#"
            className="flex min-h-11 min-w-11 items-center justify-end text-sm font-bold text-dim transition hover:text-ink"
          >
            See all
          </a>
        </div>
        {/* a row that scrolls past a phone's edges, four side by side when there's room */}
        <div className="-mx-5 mt-2 flex snap-x gap-3 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] md:(mx-0 grid grid-cols-4 overflow-visible px-0)">
          {WORKOUTS.map((w) => (
            <WorkoutCard key={w.title} {...w} />
          ))}
        </div>
      </main>
      <TabBar />
    </div>
  );
}
