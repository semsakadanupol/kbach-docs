import { clsx } from '@kbach/react-native';
import type { Tone } from './data';

// The one place that names the tones' colors. Each class is written out whole in the clsx call:
// Kbach's build finds it there ('bg-' + tone would get no style).
export function toneFill(tone: Tone): string {
  return clsx(
    tone === 'emerald' && 'bg-emerald-5',
    tone === 'sky' && 'bg-sky-5',
    tone === 'amber' && 'bg-amber-5',
    tone === 'rose' && 'bg-rose-5',
    tone === 'violet' && 'bg-violet-5',
  );
}

/** A badge's soft background in this tone. */
export function toneSoft(tone: Tone): string {
  return clsx(
    tone === 'emerald' && 'bg-emerald-5/12',
    tone === 'sky' && 'bg-sky-5/12',
    tone === 'amber' && 'bg-amber-5/15',
    tone === 'rose' && 'bg-rose-5/12',
    tone === 'violet' && 'bg-violet-5/12',
  );
}

/** The text on that badge. */
export function toneText(tone: Tone): string {
  return clsx(
    tone === 'emerald' && 'text-emerald-8 dark:text-emerald-3',
    tone === 'sky' && 'text-sky-8 dark:text-sky-3',
    tone === 'amber' && 'text-amber-9 dark:text-amber-3',
    tone === 'rose' && 'text-rose-8 dark:text-rose-3',
    tone === 'violet' && 'text-violet-8 dark:text-violet-3',
  );
}
