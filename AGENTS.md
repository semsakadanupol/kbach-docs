<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- kbach:ai-rules:start -->
## Kbach (styling)

This project is styled with Kbach.

Kbach rules. Follow them in every class you write.

1. Color shades go from 1 (lightest) to 12 (darkest). Never use 50 to 950.
   Convert: 50→1 100→2 200→3 300→4 400→5 500→6 600→7 700→8 800→9 900→10 950→11.
   Write bg-blue-6, text-gray-11, border-slate-3. Never bg-blue-500.
2. Color families: amber blue cyan emerald fuchsia gray green indigo lime
   mauve mist neutral olive orange pink purple red rose sky slate stone taupe
   teal violet yellow zinc. Single colors: white black transparent current
   gold silver bronze copper coal.
3. Every other class follows Tailwind CSS v4.3 names and values: spacing in
   steps of 4px (p-4 is 16px), variants such as hover:, md: and dark:,
   values in square brackets, a slash for opacity (bg-black/50).
   Gradients: bg-linear-to-r from-* via-* to-*.
   Write a variant once for several classes: hover:(bg-blue-7 shadow-lg)
   is hover:bg-blue-7 hover:shadow-lg. Groups nest: md:(p-8 hover:(p-10)).
4. There is no tailwind.config.js, no @tailwind, no @import "tailwindcss",
   no @theme and no @apply. Settings go in kbach.config.js
   (export default { darkMode, theme, extend, compose }). Custom animations
   go in extend.keyframes and extend.animation and are used as
   animate-<name>. To reuse a set of classes, name it in compose:
   { btn: 'px-4 py-2 rounded-lg hover:(bg-blue-7)' } and write className="btn"
   (md:btn works too; the element's own classes win over btn's).
5. Plain HTML page: put <script>window.kbachConfig = { ... }</script> BEFORE
   <script src="https://cdn.jsdelivr.net/npm/@kbach/browser"></script>.
   A theme button calls Kbach.toggle() and needs darkMode: 'class' or
   'attribute' in that config.
6. React with Vite: import { kbach } from '@kbach/react/vite' and add kbach()
   to plugins; import './kbach.css' once in the entry file. Write every class
   in full: never build one from pieces like 'bg-' + color.
7. React Native: '@kbach/react-native/babel-plugin' must be in
   babel.config.js. On a phone there is no grid, no gradients, no filters, no
   transitions or animations, no group-*, peer-*, before: or after:. Use
   flex-row for rows (a View is a column). Values in brackets: px or rem only.
8. Dark mode switches use useTheme() from '@kbach/react' or
   '@kbach/react-native': { mode, isDark, setMode, toggle }.

Full documentation: https://kbach.vercel.app
<!-- kbach:ai-rules:end -->

# kbach-docs: the Kbach documentation site

Live at **https://kbach.vercel.app**. A Next.js app styled with Kbach, built into plain
files that any static host can serve.

It's its own repository, checked out at `Kbach/apps/kbach-docs`. It installs `@kbach/*`
**from npm**, so a change in the Kbach repository shows up here only after it's
published.

**On this page:** [Commands](#commands) · [What to edit](#what-to-edit) ·
[How it fits together](#how-it-fits-together) · [Writing pages](#writing-pages) ·
[Styling rules](#styling-rules) · [Speed](#speed) · [Playground](#playground) ·
[Build and deploy](#build-and-deploy) · [Tests](#tests) ·
[When Kbach changes](#when-kbach-changes)

---

## Commands

| Command | |
| :-- | :-- |
| `npm run dev` | http://localhost:3000, live as you edit |
| `npm run build` | The whole site, in `out/` |
| `npm run start` | `out/`, as a static host serves it |
| `npm run typecheck`, `npm run lint`, `npm test` | Types, ESLint, quick tests without a browser |
| `npm run test:e2e` | Builds, then runs every browser test |

## What to edit

| To change | Edit |
| :-- | :-- |
| A page's text | `content/<slug>.md` |
| The sidebar, and moved pages | `NAV` and `REDIRECTS` in `src/lib/docs.ts` |
| The home page | `src/components/Landing.tsx`, `WorksWith.tsx` (the map) |
| The header, phone menu and footer | `Header.tsx`, `MobileNav.tsx`, `Footer.tsx` in `src/components/site/` |
| A docs page's layout | `src/components/site/DocPageView.tsx` |
| Code blocks and their tabs | `src/components/CodeBlock.tsx` |
| The 404 page | `src/components/site/NotFound.tsx` |
| `<html>`, the icon, fonts, the first scripts | `src/components/site/RootDocument.tsx` |
| Colors, fonts and animations | `kbach.config.js` |
| CSS for the whole page | `src/app/globals.css`, below the markers |
| Titles, descriptions, share tags | `src/lib/metadata.ts` |
| How Markdown looks | `src/markdown/render.tsx` (reading it: `parse.ts`) |
| A `::name` component in a page | `src/components/registry.tsx` |
| The playground | `src/components/Playground.tsx`, `src/playground/` |

Made by scripts; run again after changing their source:

| Files | Script |
| :-- | :-- |
| The headline's font, **after changing `HEADLINE` in `Landing.tsx`** | `python scripts/fonts.py` |
| Brand marks | `scripts/brand-marks.mjs` |
| The share picture | `scripts/og-image.mjs` |
| The examples' pictures, after a build | `scripts/example-thumbnails.mjs` |

## How it fits together

- **Addresses:** `/` is the home page, `/<slug>` a docs page, `/playground` the
  playground. A page can't be named like a folder in `src/app/`.
- **Shared page code is in `src/app/_site/`, one file per kind of page.** Keep them
  apart: Next.js sends the code of everything a route imports, shown or not.
- **Markdown is read while building** (`src/lib/content.ts`); the browser never reads
  files. Anything that uses `window` runs in an effect, so the first render matches the
  built HTML.
- **Links inside the site use `<SiteLink>`.** It loads a page when the reader points at
  the link, not when the link is on screen.
- **`Shell.tsx`** is around every page except the playground: header, search, and
  scrolling to a `#section`.
- **A moved page keeps its old address** through `REDIRECTS`; a moved section through
  `SECTION_REDIRECTS`.
- **The theme is applied before the first paint** by a script in `RootDocument.tsx`.
  `IconFollowsBrowser.tsx` changes the tab icon only after React has started; earlier,
  React adds a second icon.

## Writing pages

Write for someone who has never used Kbach or Tailwind CSS.

- **Check every claim** against the code or the engine (`generate_css`,
  `resolve_style_json` from `@kbach/core-engine/node`). Measure sizes, don't remember
  them.
- **Plain words and short sentences.** The example comes first, then the explanation.
- **Explain Kbach on its own.** Tailwind is named only on its own page, in the
  introduction, the FAQ and the trademark notice.
- **Say where something doesn't work,** on React Native or in plain HTML.
- **Keep a heading's text when you rewrite,** since other pages link to it.

A utility page has this order:

1. What it is and why you'd want it.
2. One small example, with a "Read it as:" line.
3. "I want to…", a table from a task to a class.
4. A section per property: what it does, when to use it, its `::classes` table.
5. "Putting it together": a real component.

`::classes` tables are made live by the engine. The "Web only" marks come from
`src/reference/native.ts`, which knows what React Native really uses.

## Styling rules

- **Write classes flat, and whole.** The plugin reads `className=`, `clsx()` and
  template literals, so a class in a `const x = "…"` gets no CSS; use backticks there.
- **Every `hover:` needs an `active:` twin,** because a phone has no hover.
- **Buttons are 44px on a touch screen** (`pointer-coarse:`).
- **No keyboard shortcuts on touch screens.** Hide them with `pointer-coarse:hidden` or
  `useTouch()`. Go by the pointer, not the width.
- **Animations sit behind `motion-safe:`.**
- **A class name never breaks over two lines.** Short inline code doesn't wrap.
- **Give `<figure>` and `<blockquote>` `m-0`.** Kbach's reset keeps their margins.
- **On the home page every section has its own form.** Don't add another grid of cards.
  Everything it shows is real, and `home.mjs` checks it against the engine.
- `src/` is formatted by hand. Use Prettier only in `content/playground/`.

## Speed

| What | Why it's there |
| :-- | :-- |
| `scripts/inline-css.mjs` | Puts each page's own CSS in its HTML. The full sheet is turned on at the reader's first move (`src/lib/fullCss.ts`) |
| Fonts in `public/fonts/` | No other server to wait for |
| "… Fallback" fonts in `fonts.css` | Text takes the same room before the font arrives, so nothing jumps |
| `[content-visibility:auto]` on the home page | Draws only what's near the screen. Not on the last section, or a jump to the end lands short |
| The first-screen animation, in `RootDocument.tsx` | Plays before React starts. `scrollReveal.ts` does the rest; keep the two alike |
| `loading="lazy"` on the logo | Otherwise React also loads the other theme's logo |
| `no-legacy-polyfills.js` | Leaves out code for browsers we don't support |

- **Keep `@kbach/core-engine` at the version `@kbach/react` uses,** or pages download the
  engine twice. `npm ls @kbach/core-engine` should say "deduped".
- A docs page scores lower on a phone because its first screen fades in. That's a
  choice.
- `scripts/fix-windows-export.mjs` repairs file names Next.js gets wrong on Windows.
  Check after a Next.js upgrade whether it's still needed.

## Playground

### Files in `src/playground/`

| File | Job |
| :-- | :-- |
| `canvas.ts` | Builds the preview's page |
| `canvas-runtime.js` | Runs inside it: inspector, device, dark mode, errors |
| `canvas-storage.js` | Stands in for `localStorage`, which a sandboxed frame blocks |
| `engine.ts` | Kbach's engine, for the checks and the CSS tab |
| `document.ts`, `configFile.ts`, `configLock.ts` | The text that stays when a file is cleared or replaced |
| `cdn.ts` | The HTML page's setup: the config and CDN tags |
| `react.ts`, `kbachModule.ts` | React mode, and `@kbach/react` inside it |
| `convert.ts` | Turns an HTML page into React and back |
| `share.ts`, `projectZip.ts` | Share links and downloads |
| `examples.ts`, `examplesMore.ts` | The first example, and the rest (loaded later) |
| `design.ts` | Which class each Design control owns |
| `nativeStyles.ts` | The React Native tab |
| `ts/` | TypeScript's language service, in a worker |

### Two kinds of page

| | HTML | React |
| :-- | :-- | :-- |
| Kbach comes from | The CDN script, for real | The playground's engine, as the build plugin does it |
| The config | `window.kbachConfig = {…}` in its own file, loaded before the CDN script | `module.exports = {…}` |
| The code | `index.html` and `script.js` or `.ts` | `App.jsx` or `.tsx`, with React from esm.sh |

The switch between them opens an example's other version, and converts any other page.

### Rules to keep

- **The reader's code is never lost without a question or an Undo.** Opening an example,
  switching kind or leaving the page asks first (`askFirst`), but only if something was
  edited. Clear all and Reset don't ask; they can be undone.
- **The frame of `index.html` and `kbach.config.js` stays.** It's dimmed and can't be
  deleted by accident. Select all, then typing, pasting or deleting, keeps a working
  page. Pasting a whole page or config replaces the file. The playground's own edits use
  `fromOutside` to pass the lock.
- **Picking or turning a device never reloads the page.** Phone and tablet act as touch
  screens.
- **The site's theme switch changes the preview too;** the preview's own button changes
  only the preview.
- **Below 640px** it shows one pane at a time, the preview first. The editor loads when
  Code is opened, so reach it through `withEditor()`.
- **`EXAMPLES` holds only the first example** until `loadExamples()` has run.
- **Keep calling `use()` with the same promise after it's done.** React reports an error
  otherwise, and only in `next dev`.
- **A group is its flat classes wherever the playground reads classes**
  (`groups.ts`; `canvas-groups.js` inside the preview).
- **`canvasBase`'s colors stay in `:where()`,** so any class on the body wins.

### Examples

Each folder in `content/playground/` is one page in both kinds, sharing a config.

- Use Kbach classes only. Animations come from the config, as classes.
- Kbach writes `translate-*` and `scale-*` as `transform`, so a keyframe that moves
  `transform` cancels a centering `-translate-x-1/2`. Center with flex instead.
- Use `backwards`, not `both`, or the last frame stays on top of `hover:`.

## Build and deploy

**Every push to `main` publishes the site** (Vercel, set up in `vercel.json`). Other
branches get a private preview.

The address is set when building:

```sh
KBACH_DOCS_URL=https://kbach.vercel.app npm run build
```

Without it there are no canonical links or share pictures, and the sitemap is empty.
Vercel has it in its settings, and `VERCEL_DEEP_CLONE=true` too, so "Last updated" dates
can come from git.

To publish without a push, build as above and run
`node scripts/deploy-vercel.mjs --prod`.

**Search engines.** Keep the verification files in `public/` (Google's, Bing's and the
IndexNow key). After a deploy, `npm run indexnow` tells Bing and others to look again;
for Google, use "Request indexing" in Search Console.

**For AI assistants.** `llms.txt` and `llms-full.txt` are made from the pages. The rules
are the first text block in `content/ai-assistants.md`, a copy of `AI_RULES` in the Kbach
repository.

## Tests

The browser tests check the built site, so build first. `npm run test:e2e` does both.

```sh
node tests/e2e/run.mjs              # every test, on the existing build
node tests/e2e/run.mjs playground   # only tests with "playground" in the name
```

They run 4 at a time, the longest first. A test that fails runs once more on its own,
since a busy computer can make a wait too short. The fast checks with no browser are
`npm run test`.

| Test | Guards |
| :-- | :-- |
| `api-reference.mjs` | Every export of the packages is on its API page (no browser needed) |
| `ai-rules.mjs` | The AI rules match the installed package (no browser needed) |
| `page-meta.mjs` | Titles, share tags, sitemap, icon, old addresses |
| `home.mjs`, `mobile.mjs`, `layout-shift.mjs` | The home page, phones, nothing jumps |
| `playground-*.mjs` | The playground, a file per feature |

A new test starts from `check.js` (`check`, `pageErrors`, `siteErrors`, `finish`), as the others do.
Tests that put an HTML page in the playground use `cdnPage(body)`, since a page without
the CDN script isn't styled. On Windows, run from a path with a capital `C:`.

## When Kbach changes

1. After a release, raise the versions in `package.json`.
2. Run `api-reference.mjs` and `ai-rules.mjs`. They say what's missing.
3. Check changed behavior by hand. No test can find that in the text.
