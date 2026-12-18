import { readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// The installed @kbach/react's version, for the header, the footer and the playground (lib/docs.ts).
const kbachVersion: string = JSON.parse(readFileSync(path.join(process.cwd(), "node_modules/@kbach/react/package.json"), "utf8")).version;

/**
 * The docs build to plain files (`out/`): one HTML file per page, that any
 * static host can serve. Nothing runs on a server.
 *
 *   npm run dev     the site at http://localhost:3000, live as you edit
 *   npm run build   out/ (then `npm run start` to look at it)
 */
const nextConfig: NextConfig = {
  // The static export for `next build` only. With it, `next dev` answered an unknown one-part
  // address (/nope) with a 500 and a blank page ("Page /[slug]/page is missing param … in
  // generateStaticParams(), which is required with output: export") instead of the 404 page
  // (2026-12-01). Without it, dev does what [slug]'s `dynamicParams = false` says: a 404.
  output: process.env.NODE_ENV === "development" ? undefined : "export",
  env: { KBACH_VERSION: kbachVersion },
  // Cache Components and Partial Prefetching (create-next-app's defaults) are
  // for pages rendered on a server; every page here is built ahead of time,
  // so they're off.
  experimental: {
    agentFeedback: true,
    // (globalNotFound is off since 2026-12-01: the 404 page is app/not-found.tsx, inside the
    // root layout. The experimental global one reloaded itself without end in `next dev`.)
  },
  turbopack: {
    // This folder is its own project (the kbach-docs repository) even when it's checked out
    // inside the Kbach repository, whose package-lock.json Next.js would otherwise take as
    // the root: it then wrote build files to apps/kbach-docs/apps/kbach-docs/.next.
    root: process.cwd(),
    // Next.js's polyfills for features every browser it supports already has: see the file. Keyed
    // by the relative request next/dist/client/app-globals.js makes (the package path doesn't match).
    resolveAlias: {
      "../build/polyfills/polyfill-module": "./src/lib/no-legacy-polyfills.js",
    },
    rules: {
      // `import text from './file?raw'` gives the file's text as a string (the
      // playground's example files and the script it puts in its canvas)
      "*": {
        condition: { query: "?raw" },
        loaders: [path.join(process.cwd(), "scripts", "raw-loader.cjs")],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
