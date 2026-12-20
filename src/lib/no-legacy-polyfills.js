// Replaces next/dist/build/polyfills/polyfill-module (next.config.ts, turbopack.resolveAlias).
// Everything that file patches is built into the browsers Next.js supports, and URL.canParse is
// used nowhere here. The noModule bundle for old browsers is untouched.
