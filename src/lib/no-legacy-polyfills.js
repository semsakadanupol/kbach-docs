// Stands in for next/dist/build/polyfills/polyfill-module (next.config.ts, turbopack.resolveAlias).
// Every feature that file patches (String trimStart/trimEnd, Symbol description, Array flat/flatMap/at,
// Promise finally, Object fromEntries/hasOwn) is built into the browsers Next.js supports (Chrome,
// Edge, Firefox 111, Safari 16.4); URL.canParse (Safari 17) is used nowhere on this site. PageSpeed
// listed the file as "Legacy JavaScript" (2026-12-17). The noModule bundle for old browsers is untouched.
