'use client';

import { useEffect } from 'react';
import { asset } from '../../lib/versions';

/**
 * The tab icon follows the browser's light or dark setting. The HTML always has the light 192px
 * icon (#kb-icon) for search engines. The swap waits until React has started: done earlier, React
 * no longer recognised the <link> and added a second one.
 */
export function IconFollowsBrowser() {
  useEffect(() => {
    const icon = document.getElementById('kb-icon');
    if (!icon) return;
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const set = () => icon.setAttribute('href', asset(dark.matches ? '/kbach-icon-192.png' : '/kbach-icon-light-192.png'));
    set();
    dark.addEventListener('change', set);
    return () => dark.removeEventListener('change', set);
  }, []);
  return null;
}
