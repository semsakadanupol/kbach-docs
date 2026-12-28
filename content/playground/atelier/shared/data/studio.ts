// How the studio works, and its journal.

export const STEPS = [
  {
    title: 'Listen for a season',
    text: 'We visit the site at dawn, noon and dusk, in rain and in sun, before we draw a line.',
  },
  {
    title: 'Build with the light',
    text: 'Every room is placed by where the sun falls, then by everything else.',
  },
  {
    title: 'Stay for a decade',
    text: 'We come back every year for ten, and fix what time\u00a0has\u00a0found.',
  },
];

export interface Post {
  kicker: string;
  title: string;
  date: string;
  /** in the accent color */
  accent?: boolean;
}

export const JOURNAL: Post[] = [
  {
    kicker: 'Essay · 6 min',
    title: 'Why every window should frame one thing',
    date: 'March 2027',
  },
  {
    kicker: 'Award',
    title: 'The Reading Room wins a Nordic prize',
    date: 'January 2027',
    accent: true,
  },
  {
    kicker: 'Process · 9 min',
    title: 'A year of drawings for\u00a0a house in Porto',
    date: 'November 2026',
  },
  {
    kicker: 'Material · 4 min',
    title: 'Lime plaster, and why\u00a0it breathes',
    date: 'September 2026',
  },
  {
    kicker: 'Studio · 3 min',
    title: "We're hiring two architects in Lisbon",
    date: 'August 2026',
  },
];
