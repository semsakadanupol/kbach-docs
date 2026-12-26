// What Aurora says: its features, plans and questions, and the sentences it types.

export interface Feature {
  icon: 'link' | 'zap' | 'lock' | 'command' | 'cloud-off';
  title: string;
  text: string;
}

export interface Plan {
  name: string;
  blurb: string;
  monthly: number;
  /** a month, billed once a year */
  yearly: number;
  features: string[];
  cta: string;
  featured?: boolean;
}

export const LINES = [
  'and the launch moves to Thursday, so the press kit goes out Monday.',
  'which means Maya can own the demo while Theo writes the post.',
  'so the waitlist gets the beta a full week before everyone else.',
];

export const FEATURES: Feature[] = [
  {
    icon: 'link',
    title: 'Links itself',
    text: 'Every note finds its neighbours. Write about a person, a place or a project, and the links appear as you type, with nothing to tag or file.',
  },
  {
    icon: 'zap',
    title: 'Instant, everywhere',
    text: 'Opens in 40 ms and searches ten thousand notes as fast as you can type.',
  },
  {
    icon: 'lock',
    title: 'Private by design',
    text: 'Your notes are encrypted on your device. Not even we can read them.',
  },
  {
    icon: 'command',
    title: 'One key for all of it',
    text: 'Every action is a few letters away: write, find, link, move, share.',
  },
  {
    icon: 'cloud-off',
    title: 'Works offline',
    text: 'On a plane or a mountain, Aurora keeps writing and syncs when you land.',
  },
];

export const PLANS: Plan[] = [
  {
    name: 'Free',
    blurb: 'For trying it on',
    monthly: 0,
    yearly: 0,
    features: ['1,000 notes', 'Links and search', 'One device'],
    cta: 'Start free',
  },
  {
    name: 'Pro',
    blurb: 'For people who write every day',
    monthly: 12,
    yearly: 10,
    features: ['Unlimited notes', 'Aurora suggestions', 'Every device, synced', 'Full history'],
    cta: 'Go Pro',
    featured: true,
  },
  {
    name: 'Team',
    blurb: 'Per writer, for a shared brain',
    monthly: 24,
    yearly: 20,
    features: ['Everything in Pro', 'Shared spaces', 'Admin and SSO', 'Help within the hour'],
    cta: 'Talk to us',
  },
];

export const QUESTIONS = [
  {
    q: 'Does Aurora write my notes for me?',
    a: 'No. It suggests a sentence when you pause, in your own voice, and only keeps it if you press Tab.',
  },
  {
    q: 'Can I bring my notes from another app?',
    a: 'Yes: Markdown folders, Notion, Evernote and Apple Notes come in with their links.',
  },
  {
    q: 'What happens if I stop paying?',
    a: 'Nothing is lost. Your notes stay yours, readable and exportable, forever.',
  },
];
