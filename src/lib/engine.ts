import { initKbach, kb } from '@kbach/react';

// The site is styled by the CSS its PostCSS plugin writes at build time, the previews' classes
// included. Only `next dev` loads the engine, for a preview written since it started. (The
// playground has its own copy, inside its frame.) kb() leaves the classes the page's CSS already
// defines to it.
let ready: Promise<void> | null = null;

export function loadEngine(): Promise<void> {
  ready ??= initKbach();
  return ready;
}

/** Styles every element inside `root` (and `root` itself), before the next paint. */
export function styleTree(root: Element) {
  for (const el of [root, ...Array.from(root.querySelectorAll('[class]'))]) {
    const cls = el.getAttribute('class');
    if (!cls) continue;
    // kb() returns the class string to use; it differs only when the engine
    // expands a class (a light/dark color whose values aren't hex).
    const resolved = kb(cls);
    if (resolved !== cls) el.setAttribute('class', resolved);
  }
}
