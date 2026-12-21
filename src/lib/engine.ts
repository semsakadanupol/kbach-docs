import { useEffect, useState } from 'react';
import { initKbach, isKbachReady, kb } from '@kbach/react';

// Most of this site is styled by the static kbach.css the Vite plugin
// writes at build time. The live previews and the playground style class
// strings that only exist at runtime (inside content/*.md, or typed by the
// reader), so they load the engine and call kb(). kb() leaves the classes
// kbach.css already defines to it, and uses the same theme (light/dark
// colors as CSS variables), so the two stylesheets never disagree.
let ready: Promise<void> | null = null;

export function loadEngine(): Promise<void> {
  ready ??= initKbach();
  return ready;
}

export function useEngine(): boolean {
  const [ok, setOk] = useState(isKbachReady());
  useEffect(() => {
    if (ok) return;
    let live = true;
    loadEngine().then(() => live && setOk(true));
    return () => {
      live = false;
    };
  }, [ok]);
  return ok;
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
