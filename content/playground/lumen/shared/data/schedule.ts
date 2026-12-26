// The programme, a day per tab. A break has no speaker.

export type Track = 'design' | 'code' | 'workshop' | 'break';

export interface Session {
  time: string;
  title: string;
  speaker?: string;
  track: Track;
}

export const DAYS: { day: string; sessions: Session[] }[] = [
  {
    day: 'Thu 14',
    sessions: [
      { time: '09:00', title: 'Doors, coffee and pastéis de nata', track: 'break' },
      { time: '10:00', title: 'Letters that move', speaker: 'Ines Duarte', track: 'design' },
      { time: '11:15', title: 'CSS is a design tool', speaker: 'Kofi Mensah', track: 'code' },
      {
        time: '14:00',
        title: 'Workshop: type on the web',
        speaker: 'Ines Duarte',
        track: 'workshop',
      },
      { time: '17:30', title: 'Rooftop drinks over the Tagus', track: 'break' },
    ],
  },
  {
    day: 'Fri 15',
    sessions: [
      { time: '10:00', title: 'The quiet interface', speaker: 'Hana Sato', track: 'design' },
      { time: '11:15', title: 'Motion on a budget', speaker: 'Lucas Ferreira', track: 'code' },
      {
        time: '14:00',
        title: 'Workshop: springs, not curves',
        speaker: 'Lucas Ferreira',
        track: 'workshop',
      },
      {
        time: '16:00',
        title: 'Design systems at 1,000 people',
        speaker: 'Amara Okafor',
        track: 'design',
      },
    ],
  },
  {
    day: 'Sat 16',
    sessions: [
      { time: '10:30', title: 'Shipping alone', speaker: 'Jonas Berg', track: 'code' },
      { time: '12:00', title: 'Lightning talks: ten in sixty minutes', track: 'design' },
      { time: '15:00', title: 'Closing: what we make next', speaker: 'Everyone', track: 'break' },
    ],
  },
];
