import { BookIcon, PlayIcon, SparklesIcon } from '../icons';

/** The parts of the site. The header, the phone menu and the shell change with it. */
export type Place = 'home' | 'docs' | 'icons' | 'playground';

/** Which part of the site a path is in. */
export function placeOf(path: string): Place {
  const slug = path.replace(/^\/+|\/+$/g, '');
  return slug === '' ? 'home' : slug === 'playground' ? 'playground' : slug === 'kbach-icons' ? 'icons' : 'docs';
}

/** Where each part of the site starts, and what it's for (the phone menu says it). */
export const PLACES = [
  { id: 'docs', label: 'Docs', href: '/introduction', icon: BookIcon, note: 'Set it up, and look up every class' },
  { id: 'icons', label: 'Icons', href: '/kbach-icons', icon: SparklesIcon, note: 'Icons and brand logos to copy' },
  { id: 'playground', label: 'Playground', href: '/playground', icon: PlayIcon, note: 'Try classes in your browser' },
] satisfies { id: Exclude<Place, 'home'>; label: string; href: string; icon: typeof PlayIcon; note: string }[];
