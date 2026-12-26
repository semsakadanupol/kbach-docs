// Today's numbers and the week's, as a health app would read them.

export type Metric = 'steps' | 'calories';

export const GOAL = { steps: 10000, calories: 600 };

export const TODAY = { steps: 7842, calories: 486, km: 5.9, minutes: 52, heart: 72 };

export const WEEK: { day: string; steps: number; calories: number }[] = [
  { day: 'M', steps: 8210, calories: 512 },
  { day: 'T', steps: 11340, calories: 701 },
  { day: 'W', steps: 6120, calories: 388 },
  { day: 'T', steps: 9870, calories: 590 },
  { day: 'F', steps: 12480, calories: 744 },
  { day: 'S', steps: 4310, calories: 260 },
  { day: 'S', steps: 7842, calories: 486 },
];

/** The week's days by name; the last one is today. */
export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];

/** The top of the week's chart: a little above the goal, or the best day. */
export const scaleOf = (metric: Metric) =>
  Math.max(GOAL[metric], ...WEEK.map((d) => d[metric])) * 1.1;

export type Tone = 'volt' | 'orange' | 'sky' | 'violet';

export const WORKOUTS: { title: string; detail: string; emoji: string; tone: Tone }[] = [
  { title: 'Morning run', detail: '5.2 km · 28 min', emoji: '🏃', tone: 'volt' },
  { title: 'Power yoga', detail: '45 min · gentle', emoji: '🧘', tone: 'violet' },
  { title: 'Bike to work', detail: '12 km · 34 min', emoji: '🚴', tone: 'orange' },
  { title: 'Swim', detail: '1,200 m · 40 min', emoji: '🏊', tone: 'sky' },
];

/** The last hour's heart rate, a reading every five minutes. */
export const HEART = [68, 71, 74, 70, 82, 96, 104, 99, 88, 79, 74, 72];

export const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n);
