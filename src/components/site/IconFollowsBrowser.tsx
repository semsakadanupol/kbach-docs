'use client';

import { useEffect } from 'react';

/**
 * The tab icon follows the browser's light or dark setting: the dark tile in a dark browser.
 * The page's HTML always declares the light 192px icon (#kb-icon, RootDocument.tsx), so search
 * engines, which don't run scripts, find it. The swap waits until React has started (2026-12-01):
 * done before, in the before-paint script, React no longer recognised the changed <link> and added
 * a second, light one; an opt-out made React rebuild the page and drop dark mode.
 */
export function IconFollowsBrowser() {
  useEffect(() => {
    const icon = document.getElementById('kb-icon');
    if (!icon) return;
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const set = () => icon.setAttribute('href', dark.matches ? '/kbach-icon-192.png' : '/kbach-icon-light-192.png');
    set();
    dark.addEventListener('change', set);
    return () => dark.removeEventListener('change', set);
  }, []);
  return null;
}
