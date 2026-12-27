import { readFileSync } from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

// The installed @kbach/react's version, for the header, the footer and the playground (lib/docs.ts).
const kbachVersion: string = JSON.parse(readFileSync(path.join(process.cwd(), "node_modules/@kbach/react/package.json"), "utf8")).version;

/**
 * The docs build to plain static files in out/, one HTML file per page.
 *
 *   npm run dev     the site at http://localhost:3000, live as you edit
 *   npm run build   out/ (then `npm run start` to look at it)
 */
const nextConfig: NextConfig = {
  // Static export for `next build` only. In `next dev` it turns an unknown address into a 500
  // instead of the 404 page.
  output: process.env.NODE_ENV === "development" ? undefined : "export",
  // An old release's copy lives in a folder (/v0.0.1): scripts/freeze-version.mjs, src/lib/versions.ts
  basePath: process.env.KBACH_DOCS_BASE || undefined,
  env: { KBACH_VERSION: kbachVersion, KBACH_DOCS_BASE: process.env.KBACH_DOCS_BASE ?? "" },
  // The playground's preview is a sandboxed frame with no origin: it fetches the local Kbach CDN
  // build's .wasm (public/kbach/, scripts/kbach-browser.mjs) cross-origin. `next dev` only: an
  // export has no headers (serve.mjs and vercel.json send the same).
  ...(process.env.NODE_ENV === "development"
    ? { headers: async () => [{ source: "/kbach/:file*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }] }
    : {}),
  // Cache Components and Partial Prefetching are for server-rendered pages. Every page here is
  // built ahead of time, so they're off.
  experimental: {
    agentFeedback: true,
    // (globalNotFound is off: the 404 page is app/not-found.tsx, inside the root layout. The
    // experimental global one reloads itself without end in `next dev`.)
  },
  turbopack: {
    // This folder is its own project, even inside the Kbach repo. Without this, Next.js takes the
    // Kbach repo as the root and writes to apps/kbach-docs/apps/kbach-docs/.next.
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
      // `import folder from '…/<id>/example.json?example'`: a playground example's whole folder
      "example.json": {
        condition: { query: "?example" },
        loaders: [path.join(process.cwd(), "scripts", "example-loader.cjs")],
        as: "*.js",
      },
    },
  },
};

export default nextConfig;
