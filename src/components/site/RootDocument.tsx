import type { ReactNode } from 'react';
import '../../styles/fonts.css';
import '../../app/globals.css';
import '../../styles/motion.css';
import '../../styles/editor.css';
import { IconFollowsBrowser } from './IconFollowsBrowser';

// Runs before the first paint, so a dark-mode reader never sees a flash of
// the light page. It makes the phone browser's bar color itself: a tag React
// drew and this script then changed, React no longer knows as its own, and it
// added copies. (The same is why the tab icon's dark tile waits for React:
// IconFollowsBrowser. The icon <link> itself is in the HTML, for search engines.)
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

// Before the first paint, for the scroll reveal (components/scrollReveal.ts): marks the page
// so motion.css keeps its blocks hidden until the reveal plays them in, the ones on the first
// screen included, without showing them first. Not for reduced motion or a browser the reveal
// can't run in. If the reveal never takes over (its script failed), everything shows after 3s.
//
// It also plays the first screen itself, as soon as the HTML is read (2026-12-17): the same
// rise as scrollReveal.ts (keep the two alike), for the blocks one IntersectionObserver report
// finds on screen. Waiting for scrollReveal.ts meant waiting for React to start the whole page,
// and a docs page's first paragraphs (its largest paint) showed about 1.8s late on a phone
// (PageSpeed). scrollReveal.ts takes over the rest and skips what this revealed.
const REVEAL_BEFORE_PAINT = `
(function () {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    var html = document.documentElement;
    html.setAttribute('data-kb-reveal', 'wait');
    setTimeout(function () {
      if (html.getAttribute('data-kb-reveal') !== 'on') html.removeAttribute('data-kb-reveal');
    }, 3000);
    document.addEventListener('DOMContentLoaded', function () {
      if (html.getAttribute('data-kb-reveal') !== 'wait') return;
      var keys = location.hash.length > 1
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, translate: '0 40px' }, { opacity: 1, translate: '0 0' }];
      var n = 0;
      var io = new IntersectionObserver(function (entries) {
        io.disconnect();
        if (html.getAttribute('data-kb-reveal') !== 'wait') return;
        entries.forEach(function (e) {
          var el = e.target;
          if (!e.isIntersecting || el.hasAttribute('data-revealed')) return;
          el.setAttribute('data-revealed', '');
          if (e.boundingClientRect.bottom > 0) el.animate(keys, { duration: 800, easing: 'cubic-bezier(0.25, 1, 0.5, 1)', fill: 'backwards', delay: 150 + Math.min(n++, 8) * 70 });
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
        {/* The icon, in the HTML itself (2026-12-01): search engines read it without running scripts.
            Until then it was only in <noscript> and added by the script, so Google found none and
            showed vercel.app's. 192px, a multiple of 48 as Google asks; /favicon.ico too. The
            dark tile for a dark browser comes after React starts (IconFollowsBrowser), so React
            still recognises this <link> when it does. */}
        <link id="kb-icon" rel="icon" type="image/png" sizes="192x192" href="/kbach-icon-light-192.png" />
        <link rel="apple-touch-icon" href="/kbach-logo-256.png" />
        {/* The fonts are this site's own (styles/fonts.css); all three latin files (text,
            headings, code: the first screen has each) are fetched with the page, not once the
            CSS is read. (Until 2026-12-17 a Google Fonts stylesheet here held up the first paint.) */}
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/fraunces-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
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
