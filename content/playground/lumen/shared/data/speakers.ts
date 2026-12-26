// The speakers. tone picks the portrait's colors.

export type Tone = 'volt' | 'violet' | 'rose' | 'sky' | 'amber' | 'emerald';

export interface Speaker {
  name: string;
  role: string;
  company: string;
  talk: string;
  tone: Tone;
}

export const SPEAKERS: Speaker[] = [
  {
    name: 'Ines Duarte',
    role: 'Type designer',
    company: 'Fábrica',
    talk: 'Letters that move',
    tone: 'volt',
  },
  {
    name: 'Kofi Mensah',
    role: 'Design engineer',
    company: 'Northwind',
    talk: 'CSS is a design tool',
    tone: 'violet',
  },
  {
    name: 'Hana Sato',
    role: 'Creative director',
    company: 'Studio Ma',
    talk: 'The quiet interface',
    tone: 'rose',
  },
  {
    name: 'Lucas Ferreira',
    role: 'Staff engineer',
    company: 'Pinecone',
    talk: 'Motion on a budget',
    tone: 'sky',
  },
  {
    name: 'Amara Okafor',
    role: 'Head of design',
    company: 'Halcyon',
    talk: 'Design systems at 1,000 people',
    tone: 'amber',
  },
  {
    name: 'Jonas Berg',
    role: 'Indie developer',
    company: 'Saltmarsh',
    talk: 'Shipping alone',
    tone: 'emerald',
  },
];
