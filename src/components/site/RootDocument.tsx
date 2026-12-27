import type { ReactNode } from 'react';
import '../../styles/fonts.css';
import '../../app/globals.css';
import '../../styles/motion.css';
import '../../styles/editor.css';
import { IconFollowsBrowser } from './IconFollowsBrowser';
import { asset } from '../../lib/versions';

// Runs before the first paint, so a dark-mode reader never sees the light page. It sets the phone
// browser's bar color itself: a tag React drew and this then changed, React no longer recognises,
// and it adds copies. (For the same reason the tab icon's dark tile waits for React:
// IconFollowsBrowser.)
const BEFORE_PAINT = `
(function () {
  var head = document.head;
  // (the tab icon's dark tile: IconFollowsBrowser, once React has started)
  // the saved theme: the same key @kbach/react uses
  var dark = false;
  try {
    var saved = localStorage.getItem('kbach-theme');
    dark = saved === 'dark' || ((!saved || saved === 'system') && matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e) {}
  document.documentElement.classList.add(dark ? 'dark' : 'light');
  var bar = document.createElement('meta');
  bar.name = 'theme-color';
  bar.content = dark ? '#1a2125' : '#faf7f0';
  head.appendChild(bar);
})();
`;

// Before the first paint, for the scroll reveal (components/scrollReveal.ts): marks the page so
// motion.css keeps blocks hidden until they're played in. Not for reduced motion or a browser the
// reveal can't run in. If the reveal never takes over, everything shows after 3s.
//
// It also plays the first screen as soon as the HTML is read, without waiting for React, with the
// same rise as scrollReveal.ts (keep the two alike). The first screen starts faint, not hidden, so its
// text counts as there from the first paint (Largest Contentful Paint: seconds on a slow phone). It must not touch the blocks' attributes: React
// compares them with its own when it starts, and reports a hydration mismatch. So a played block
// stays shown by its animation (fill: both), kept in window.__kbPlayed until scrollReveal.ts marks it.
const REVEAL_BEFORE_PAINT = `
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    var html = document.documentElement;
    html.setAttribute('data-kb-reveal', '');
    if (location.hash.length > 1) html.setAttribute('data-kb-at', '');
    var played = window.__kbPlayed = new Map();
    setTimeout(function () {
      if (window.__kbReveal) return;
      html.removeAttribute('data-kb-reveal');
      played.forEach(function (a) { a.effect.updateTiming({ fill: 'backwards' }); });
      played.clear();
    }, 3000);
    document.addEventListener('DOMContentLoaded', function () {
      if (window.__kbReveal || !html.hasAttribute('data-kb-reveal')) return;
      var keys = location.hash.length > 1
        ? [{ opacity: 0.3 }, { opacity: 1 }]
        : [{ opacity: 0.3, translate: '0 40px' }, { opacity: 1, translate: '0 0' }];
      var n = 0;
      var io = new IntersectionObserver(function (entries) {
        io.disconnect();
        if (window.__kbReveal || !html.hasAttribute('data-kb-reveal')) return;
        entries.forEach(function (e) {
          var el = e.target;
          if (!e.isIntersecting) return;
          var r = e.boundingClientRect;
          if (r.bottom <= 0) {
            played.set(el, el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 1, fill: 'both' }));
            return;
          }
          var tile = el.getAttribute('data-reveal') === 'tile';
          played.set(el, el.animate(tile ? [{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }] : keys, {
            duration: 800,
            easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
            fill: 'both',
            delay: tile ? 300 + Math.min(Math.max(r.top, 0) * 0.45, 500) + Math.min(r.left * 0.2, 300) : 150 + Math.min(n++, 8) * 70,
          }));
        });
      }, { rootMargin: '100000px 0px 0px 0px' });
      document.querySelectorAll('[data-prose] > *, [data-reveal]').forEach(function (el) { io.observe(el); });
    });
  } catch (e) {}
})();
`;

/**
 * The page around everything: <html>, the fonts, the tab icon and the theme.
 * Used by the root layout (app/layout.tsx) and by the 404 page.
 */
export function RootDocument({ children }: { children: ReactNode }) {
  return (
    // the theme script sets a class on <html> before React starts
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* the icon is in the HTML itself, so search engines find it without running scripts. 192px, a
            multiple of 48 as Google asks; /favicon.ico too. The dark tile comes after React starts
            (IconFollowsBrowser), so React still recognises this <link>. */}
        <link id="kb-icon" rel="icon" type="image/png" sizes="192x192" href={asset('/kbach-icon-light-192.png')} />
        <link rel="apple-touch-icon" href={asset('/kbach-logo-256.png')} />
        {/* the fonts are this site's own (styles/fonts.css); the three latin files (text, headings,
            code) are fetched with the page, not once the CSS is read. */}
        <link rel="preload" href={asset('/fonts/geist-latin.woff2')} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={asset('/fonts/fraunces-latin.woff2')} as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href={asset('/fonts/geist-mono-latin.woff2')} as="font" type="font/woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
        <script dangerouslySetInnerHTML={{ __html: REVEAL_BEFORE_PAINT }} />
      </head>
      <body className="bg-page">
        <IconFollowsBrowser />
        {children}
      </body>
    </html>
  );
}
