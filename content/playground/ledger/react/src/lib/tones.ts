import { clsx } from '@kbach/react';
import type { Tone } from './data';

// A tone as a text color. The charts and dots draw with bg-current, stroke-current and
// fill-current, so this is the one place that names the colors. Each class is written out whole
// in the clsx call: Kbach's build finds it there ('text-' + tone would get no CSS).
export function toneText(tone: Tone): string {
  return clsx(
    tone === 'emerald' && 'text-emerald-5',
    tone === 'sky' && 'text-sky-5',
    tone === 'amber' && 'text-amber-5',
    tone === 'rose' && 'text-rose-5',
    tone === 'violet' && 'text-violet-5',
  );
}

/** The soft background and text of a badge in this tone. */
export function toneSoft(tone: Tone): string {
  return clsx(
    tone === 'emerald' && 'bg-emerald-5/12 text-emerald-8 dark:text-emerald-3',
    tone === 'sky' && 'bg-sky-5/12 text-sky-8 dark:text-sky-3',
    tone === 'amber' && 'bg-amber-5/15 text-amber-9 dark:text-amber-3',
    tone === 'rose' && 'bg-rose-5/12 text-rose-8 dark:text-rose-3',
    tone === 'violet' && 'bg-violet-5/12 text-violet-8 dark:text-violet-3',
  );
}
