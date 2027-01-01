// An example on a screen the reader picks. `sm:` looks at the browser's window, which doesn't change
// when someone picks "Phone" above an example. So there its classes are written with a variant that
// looks at a mark on the box around it: sm:flex → [.at-sm_&]:flex, which counts inside class="at-sm".
//
// A wider screen has more marks, and so its rules win over a narrower one's, as they do on a real page.
// postcss.config.mjs puts these classes in the site's CSS. (No imports: Node reads this file as it is.)

const WIDTHS = ['sm', 'md', 'lg', 'xl', '2xl'];
const VARIANT = /(?<![^:])(max-)?(sm|md|lg|xl|2xl):/g;

export type Screen = 'phone' | 'tablet' | 'desktop';

/** How many of WIDTHS each screen has reached. */
const REACHED: Record<Screen, number> = { phone: 0, tablet: 2, desktop: 3 };

/** One class (no groups), for the box that has `screenMarks`. A class without a screen variant stays as it is. */
export function onPickedScreen(cls: string): string {
  return cls.replace(VARIANT, (_, max: string | undefined, width: string) => {
    const upTo = WIDTHS.slice(0, WIDTHS.indexOf(width) + 1);
    return max ? `[.below-${width}_&]:` : `[${upTo.map((w) => '.at-' + w).join('')}_&]:`;
  });
}

/** The marks for the box around the example. */
export const screenMarks = (screen: Screen): string => WIDTHS.map((w, i) => (i < REACHED[screen] ? 'at-' : 'below-') + w).join(' ');

/** The screens on which an example with these classes looks different. None: it has no screen variants. */
export function screensOf(classes: string[]): Screen[] {
  const widths = new Set(classes.flatMap((c) => [...c.matchAll(VARIANT)].map((m) => m[2])));
  if (!widths.size) return [];
  return widths.has('lg') ? ['phone', 'tablet', 'desktop'] : ['phone', 'desktop'];
}
