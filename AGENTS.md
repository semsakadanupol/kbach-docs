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
   <script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>.
   A theme button calls Kbach.toggle() and needs darkMode: 'class' or
   'attribute' in that config.
6. React with Vite: import { kbach } from 'kbach-react/vite' and add kbach()
   to plugins; import './kbach.css' once in the entry file. Write every class
   in full: never build one from pieces like 'bg-' + color.
7. React Native: 'kbach-react-native/babel-plugin' must be in
   babel.config.js. On a phone there is no grid, no gradients, no filters, no
   transitions or animations, no group-*, peer-*, before: or after:. Use
   flex-row for rows (a View is a column). Values in brackets: px or rem only.
8. Kbach also has classes Tailwind does not (web only). Use them instead of
   writing keyframes, media queries or JavaScript for the same thing:
   - animate-fade-in-up, animate-zoom-in, animate-shake, animate-shimmer, with
     animate-delay-200, animate-duration-700, animate-once; stagger-100 on a
     list's parent; animate-on-view to play it on scroll. Put motion-safe:
     before animations that move.
   - pt-safe, pb-safe-or-4, h-screen-safe for a phone's notch and home bar.
   - p-fluid-8, gap-fluid-4/12, text-fluid-4xl grow with the screen.
   - grid-cols-fit-64: as many columns as fit, no breakpoints needed.
   - anchor/menu on a button and anchored/menu anchor-bottom on its popup.
   - corner-squircle, clip-hexagon, text-gradient, text-stroke-2, ease-spring.
9. Dark mode switches use useTheme() from 'kbach-react' or
   'kbach-react-native': { mode, isDark, setMode, toggle }.

Full documentation: https://kbach.vercel.app
<!-- kbach:ai-rules:end -->

# kbach-docs: the Kbach documentation site

Live at **https://kbach.vercel.app**. A Next.js app styled with Kbach, built into plain
files that any static host can serve.

It's its own repository, checked out at `Kbach/apps/kbach-docs`. It installs `kbach-*`
**from the Kbach repository next to it**, not from npm: `npm run kbach:update` packs
`core-engine`, `react`, `browser`, `react-native` and `icons` from `../../packages` into
`kbach-packs/` (not committed) and installs them. Build those packages first; run it again
after changing one. A clone without the Kbach repository around it can't install.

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
| `npm run kbach:update` | Installs the Kbach packages from `../../packages` again |
| `npm run docs:freeze` | Keeps this version's docs, before they move on to the next release (see [Old versions](#old-versions)) |

## What to edit

| To change | Edit |
| :-- | :-- |
| A page's text | `content/<slug>.md` |
| The sidebar's groups, and moved pages | `NAV` and `REDIRECTS` in `src/lib/docs.ts`; a group's icon on the 404 page: `sections.ts` (the sidebar has none on purpose) |
| How the sidebar looks, in the docs, the phone menu and the icon browser | `src/components/SideNav.tsx` (`SideGroup`, `sideRow`) |
| "On this page": the list at the right, and the bar under the header below xl | `src/components/Toc.tsx` (`Toc`, `PageBar`). The page's title comes first, for the part before the first heading |
| An example: its result with its code under it | `src/components/Preview.tsx`; `replay` in its fence, for an animation that plays once, adds a Play again button and starts as its block is nearly in, so the two are one movement. No engine is loaded for it: `postcss.config.mjs` puts the examples' classes (and the `::animations`) in the site's CSS. Only `next dev` loads it, for a class written since it started |
| The Phone, Tablet and Desktop buttons above an example | They come by themselves when its classes have `sm:` to `2xl:`. As it opens, an example keeps its real variants and is only drawn smaller (`zoom`); picking a screen writes `sm:flex` as `[.at-sm_&]:flex`, for a mark on the box around it (`src/reference/screens.ts`, also in `postcss.config.mjs`). Not container queries: Safari measures them wrongly inside `zoom` |
| What a click does in an example | `src/lib/exampleLinks.ts`: a `#` link never moves the docs page; in a `<nav>` it takes `aria-current`, so write the look with `aria-[current=page]:`. Forms aren't sent |
| How an example's `<dialog>` opens and closes | With classes only, as the page tells readers to write it: `block invisible open:visible` and a transition. Not `display` with `transition-discrete`: Firefox and Safari then close it at once. `slide-in-right` **moves** to the right, so it's for the left side |
| The examples' pictures | `public/examples/*.svg`, drawn for the docs: a river, a farm, a teapot, noodles and three faces. Never a colored box where a picture belongs |
| The animation galleries (`::animations`) | `src/components/Animations.tsx`: the button stays still and the card in it moves, or an animation could move out from under the pointer and start over |
| Which browsers a class works in, and the Web only marks | `scripts/browser-support.mjs` writes `src/reference/support.generated.json` from the CSS each class makes and MDN's data; `src/components/Support.tsx` shows it, on every `::classes` table, on `::support stuck:` lines for variants, and on the Browser support page. Never write a browser or a version by hand. For new versions, update `@mdn/browser-compat-data`. A newer variant named in a table without a `::support` line stops the build |
| The home page | `src/components/Landing.tsx`, `WorksWith.tsx` (the map); its icons and logos: `src/app/_site/home.tsx`, which draws them at build time to keep the set out of the page's script |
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
| The search box over a page's tables (`::filter Find a class: padding, round…`) | `src/components/TableFilter.tsx`. It filters every table row on the page; `p-4` finds `p-*` |
| The `@beta` in install commands and CDN addresses | `withBeta` in `src/lib/docs.ts` adds it while the installed Kbach is a beta. In `content/` and in code, write them without it: `npm install kbach-react` |
| The playground's screen | `src/components/Playground.tsx` and its parts ([The screen](#the-screen)); what it runs is in `src/playground/` |
| A row of tabs or chips that can be wider than its room | `scrollStrip` (`src/lib/scrollStrip.ts`) as its `ref`: a mouse wheel or drag scrolls it and the cut edge fades. Never hide a row's scrollbar without it |
| Closing a menu, popup or sheet with a movement | `leave` (`src/lib/leave.ts`) as the `ref` of its outer element, and `data-leave` on the part that moves. Every new overlay needs it: React takes a closed one out at once, so its CSS can only animate it opening. An overlay that stays in the page (`MobileNav`, the icon browser's `Drawer`) uses a transition, and a `<dialog>` closes after it: Chromium alone animates a closed one (`allow-discrete`) |
| The bar at the top, and the playground's own | `src/components/site/Header.tsx`: its parts (`Brand`, `SiteNav`, `ThemeToggle`, `GitHubLink`) make up both. The playground's drops them by its own width (`@min-[…]`): the site links go into the `MobileNav` below lg; the theme is in its Menu too, for the smallest phones |
| The icon browser (`/kbach-icons`) | `src/components/site/IconsPage.tsx`, with the docs pages' sidebar parts and title (keep the title in step with `DocPageView.tsx`); a picked icon opens in a popup (`Popup`, a native `<dialog>`) that must fit without scrolling from 1280 × 640 up and on a phone, and its picture is drawn at 3 times the size picked (2 on a phone), or 16, 20 and 24 look alike; icons or logos are tabs under the title (`SetTabs`), and a look is always a drawing with its name (`LookPicker`), also on a phone; below lg its groups are a drawer (`Drawer`), opened beside the search; its SVG tab copies and downloads the package's whole file, never one in Kbach classes: people paste it where there's no Kbach (Figma, an email); other words a search finds an icon by: `src/lib/iconWords.ts` |

Made by scripts; run again after changing their source:

| Files | Script |
| :-- | :-- |
| The headline's font, **after changing `HEADLINE` in `Landing.tsx`** | `python scripts/fonts.py` |
| The site's own icons (`icons.tsx`), all from `kbach-icons`: don't draw one by hand, add its name to the script. Importing the package there would put every icon in every page | `scripts/site-icons.mjs` (part of `dev` and `build`), which also writes how they move (`siteMotions.generated.ts`) |
| The site's icons moving: one round of their own motion on hover, focus or a tap in any link or button, and when a `data-icon-view` block scrolls into view. `data-icon-still` keeps one out. The motions are a file of their own, fetched when the first icon plays: don't import it anywhere else | `src/lib/iconMotion.ts`; the home page's icons: `src/lib/homeIcons.json` |
| Brand marks, from `kbach-icons` too | `scripts/brand-marks.mjs` |
| The share picture | `scripts/og-image.mjs` |
| The examples' pictures, after a build | `scripts/example-thumbnails.mjs [id…]` |
| `public/kbach/`: `kbach-browser`'s build and `kbach-icons`' `kb-icons.js`, which the playground's HTML pages load, and `kb-brands.js`, which it loads from beside itself for a `<kb-brand>`, and `html-tags.json`, what its editor suggests for `<kb-icon>` and `<kb-brand>` | `scripts/kbach-browser.mjs` (part of `dev` and `build`) |
| `public/ts/files.json`: the playground's TypeScript types | `scripts/ts-files.mjs` (part of `dev` and `build`); `react-native`'s, `react-native-safe-area-context`'s, `react-native-svg`'s and the Expo packages' are the short `scripts/react-native-types.d.ts`, `scripts/react-native-safe-area-context-types.d.ts`, `scripts/react-native-svg-types.d.ts` and `scripts/expo-types.d.ts` |

## How it fits together

- **Addresses:** `/` is the home page, `/<slug>` a docs page, `/playground` the
  playground, `/kbach-icons` the icon browser (no file in `content/`: its title is in
  `src/app/_site/icons.tsx`, its search entry in `searchEntries()`). Docs, Icons and
  Playground are in the middle of the header on every page: `PLACES` in `places.ts`.
- **One header for every page** (`Header.tsx`), 56px tall. Only under 640px is it different: the
  links go into the menu (`MobileNav.tsx`). From 640 to 1024px the docs' page list
  opens from "All pages" in the bar under the header.
- **On a docs page, what sticks uses `top-(--bar)`,** and what's scrolled to adds it to its
  `scroll-mt`: `--bar` is the header's height, with the "On this page" bar's below xl.
- **Only the group being read is open in the sidebar,** and the ones the reader opened
  (`kbach-docs-open` in localStorage), so all eleven names fit on a screen. A link in a closed
  group is in the page but hidden: a test opens the group first.
- **Text stops at 38rem, about 70 letters a line;** code, examples and tables take the whole
  column.
- A page can't be named like a folder in `src/app/`.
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
  `SECTION_REDIRECTS`, which also works on a page that's still there.
- **What rises in as it's scrolled to:** each block of a page's text, and whatever has `data-reveal`.
  `data-reveal="tile"` is for a grid: each tile waits by its place on the screen. The icon browser
  takes it off while someone searches.
- **The theme is applied before the first paint** by a script in `RootDocument.tsx`.
  `IconFollowsBrowser.tsx` changes the tab icon only after React has started; earlier,
  React adds a second icon.

## Writing pages

Write for someone who has never used Kbach or Tailwind CSS.

- **Check every claim** against the code or the engine (`generate_css`,
  `resolve_style_json` from `kbach-core-engine/node`). Measure sizes, don't remember
  them.
- **Plain words and short sentences.** The example comes first, then the explanation.
- **Explain Kbach on its own.** Tailwind is named only on its own page, in the
  introduction, the FAQ and the trademark notice.
- **Say where something doesn't work,** on React Native or in plain HTML.
- **Give a heading an id and keep it:** `## Space between {#gap}`. Other pages link to it, and
  its words can then change. If it moves to another page, add it to `SECTION_REDIRECTS`.
- **Say each thing once,** on the page it belongs to, and link to it from the others.

A utility page has this order:

1. An example, first thing, and two or three sentences on what it shows.
2. "Find the class you need": a table from a task to a class.
3. A section per task, named after the task ("Limit the width"), the most used first: one
   sentence, an example, what to know, its `::classes` table.
4. "On React Native": only what's different.
5. "Example: …": a real component.

`sizing.md` and `flexbox.md` are the pattern.

A page under **Ready-made parts** (`buttons.md` is the pattern) is for copying: an example first,
then one section per kind of the part, named by what the reader wants, with a sentence on when to
use it and the one or two classes that do the work. It ends with "In a phone app". A part that needs
a script has it right under its example, to copy ([Scripts](#scripts-under-an-example)). Anything wider than a phone changes
with the screen (`sm:`, `md:`, `lg:`), and belongs to the same shop, Kampot Pepper. Every example works
in dark mode, with a keyboard and on a phone.

`all-classes.md` and `all-variants.md` list **everything** the engine knows, a row each. A new class or
variant needs a row there, or `npm test` fails. A word that needs explaining goes in `words.md`.

An example is a `preview` fence. `mark` marks the classes it's about, in its code:

````md
```preview mark="flex-1 gap-3"
<div class="flex gap-3">…</div>
```
````

- Its code is always shown, and starts cut short when it takes over 14 lines on the screen.
- Put each element on its own line, and keep the classes that aren't the point few.
- **Text on white, and white text on a color, is shade 8:** the only one that's dark enough (4.5 to 1)
  in all 26 colors. `indigo-7` is too, and the buttons use it: `bg-indigo-7`, `hover:` 8, `active:` 9.
- **`flex-1` in a `flex-col` takes a child's height away,** when nothing gives the column one.
- **A button's text isn't centered by itself:** Kbach's reset gives it its parent's
  alignment. Write `text-center` on a wide one.

#### Scripts under an example

Three fences under the `preview`, drawn as tabs with a copy button: ` ```js tab="JavaScript"
title="toast.js" `, then ` ```ts tab="TypeScript" title="toast.ts" ` and ` ```tsx tab="React"
title="Toast.tsx" ` (the whole part as a component).

- **The JavaScript runs in the example:** `parse.ts` gives it to the last `preview` of its section,
  and `Preview.tsx` runs it each time it writes the example's HTML, which is more than once (the icons
  near the screen, another screen picked). So a script only touches elements of its own example, and
  adds nothing to `document` or `window`.
- **An `id` is used once in a page,** the headings' ids included.
- The TypeScript is the same script with types. `tests/part-scripts.mjs` checks all three.
- Where a script goes is explained once, in `plain-html.md#scripts`: link to it.
- A part that works with HTML alone (`popover`, `<details>`, `onclick` on a `<dialog>`) gets no script.

`::classes` tables hold what the engine makes for each class with Kbach's default theme:
`scripts/browser-support.mjs` works them out before every `dev` and `build`, into
`src/reference/classes.generated.json`. A line added while `next dev` runs shows its CSS after a
restart. The "Web only" marks come from `src/reference/native.ts`, which knows what React Native
really uses.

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
- **The home page has six sections, each with its own form,** in the order a reader asks: what is it,
  how does it feel, what comes with it, what if I get it wrong, how do I start. Don't add another grid
  of cards, or a list the menu already has.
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
| No engine on a docs page | It's a 200 KB download, and its stylesheets restyle the whole page. The examples and tables have their CSS from the build; `useColors()` would bring it back |
| `html[data-kb-reveal]` is set once, before the page is read, and never changed | A changed attribute on `<html>` restyles every element. `window.__kbReveal` says that the reveal runs |
| The first screen starts faint (`opacity: .3`), not hidden, and nothing around it fades in | Text at opacity 0 doesn't count as painted, so the page would count as empty until React runs |
| `[content-visibility:auto]` on an example's cut-short code | Always 15rem high, so the browser can skip it until it's near the screen, and nothing moves |
| `<kb-later-icon>` in an example far down (`Preview.tsx`) | The icon scripts (up to 730 KB) load, and draw, only for examples near the screen |
| `startTransition` and `warmRules` in the playground | The work is done in short steps, so taps are answered meanwhile |
| `loading="lazy"` on the logo | Otherwise React also loads the other theme's logo |
| `no-legacy-polyfills.js` | Leaves out code for browsers we don't support |

- **Keep `kbach-core-engine` at the version `kbach-react` uses,** or pages download the
  engine twice. `npm ls kbach-core-engine` should say "deduped".
- **Aim for 90 or more in Lighthouse on a phone** (100 for everything but Performance), on a build
  served with compression. `next dev` says nothing about speed. Run it three times: a busy computer
  takes 10 points or more off.
- `scripts/fix-windows-export.mjs` repairs file names Next.js gets wrong on Windows.
  Check after a Next.js upgrade whether it's still needed.

## Playground

### Files in `src/playground/`

| File | Job |
| :-- | :-- |
| `canvas.ts` | Builds the preview's page |
| `preview.ts` | What goes into it: the page's CSS, and the script built with the reader's files (`buildScript`, for the preview and Open in a new tab) |
| `starters.ts` | The code a new React or React Native page starts with |
| `canvas-runtime.js` | Runs inside it: picking an element to edit, device, dark mode, errors |
| `canvas-storage.js` | Stands in for `localStorage`, which a sandboxed frame blocks |
| `engine.ts` | Kbach's engine, for the checks and `kbach.css` |
| `document.ts`, `configFile.ts`, `configLock.ts` | The text that stays when a file is cleared or replaced |
| `cdn.ts` | The HTML page's setup: the config and CDN tags |
| `react.ts`, `kbachModule.ts` | React mode, and `kbach-react` inside it |
| `nativeModule.ts` | React Native mode: react-native-web, `kbach-react-native`'s phone build, and a stand-in for `react-native-safe-area-context` |
| `iconsModule.ts` | `kbach-icons` in React and React Native pages, when the code imports it: the ESM files for React, the phone build for React Native, and a stand-in for `react-native-svg` that draws real `<svg>` elements. An HTML page's `<kb-icon>` needs none of it: its CDN script is swapped for this site's (`withLocalCdn`) |
| `expoModules.ts` | The preview's stand-ins for `expo-linear-gradient`, `expo-blur`, `expo-font`, `@react-native-masked-view/masked-view` and `@expo-google-fonts/*` (the real fonts, from Google Fonts). A new package needs its stand-in here, its types in `scripts/expo-types.d.ts` and its version in `EXPO_VERSIONS` (`setupFiles.ts`, the one Expo installs) |
| `setupFiles.ts` | The rest of a real project of each kind (`package.json`, `app.json`, `README.md`, …): the Explorer's read-only files, and the download's. A project lists `react-native-safe-area-context`, `kbach-icons` and `react-native-svg` when its code imports them (`usesSafeArea`, `usesIcons`, `usesSvg`), and the Expo packages (`nativePackages`) |
| `convert.ts` | Turns an HTML page into React and back |
| `share.ts`, `projectZip.ts` | Share links and downloads |
| `userFiles.ts`, `userModules.ts` | The reader's own files: paths, names, and how they run in the preview |
| `examples.ts`, `examplesMore.ts` | The first example, and the rest (loaded later); `scripts/example-loader.cjs` reads each folder |
| `devices.ts` | The phones, foldables and tablets: their screens' sizes, and what their bars cover |
| `errors.ts` | What the error screen says: `compileError` and `canvasError` make a `PageError`, with its file, line, column, steps and components; `codeFrame`, `errorHelp` (a hint in plain words), `errorText` (what Copy copies) |
| `panes.ts` | The widths where the layout changes: one view at a time, a phone, the Inspect panel beside the result |
| `nativeStyles.ts` | `native-styles.js` |
| `ts/` | TypeScript's language service, in a worker |

### The screen

Made for someone who has never seen it: the code, the result, and few buttons, each with a
word on it. In `src/components/`:

| File | Job |
| :-- | :-- |
| `Playground.tsx` | The whole screen, and what every button does |
| `PlaygroundMenu.tsx` | The Menu: everything there's no button for, searchable (`menuItems` in Playground); also Go to a file |
| `EditPanel.tsx` | Inspect: click something in the result to see its classes (switch, add, remove), its path, its box model and its styles |
| `ElementTree.tsx` | Inspect's tree of the page's elements (the canvas lists them: `pageTree` in `canvas-runtime.js`) |
| `WindowSize.tsx` | Desktop's window: the edges that resize it, and its size to type |
| `Guide.tsx` | The beginner's guide beside the code, in two tabs: `PlaygroundGuide.tsx`, how to use the playground, and `StyleGuide.tsx`, writing their own styles (`GuideParts.tsx`: what both are written with) |
| `PlaygroundParts.tsx` | The file tabs, the line under the code, the console, the messages, the questions, the phone's bar |
| `ErrorScreen.tsx` | The error over the result, and the pill that brings it back |
| `ExamplesGallery.tsx` | The designs to open |
| `projectFiles.tsx`, `Explorer.tsx` | Each kind's files (ids, paths, icons, which tabs are open), and their tree |
| `DeviceFrame.tsx` | The device around the result (its sizes are in `playground/devices.ts`) |
| `PlaygroundLoading.tsx` | The outline shown while the rest loads: the same boxes in the same places |

- **A new action goes in the Menu,** in plain words, with the words someone may search for
  in `also`. A button in the bars is for what most people need every time.
- **It opens on the design's own code.** The setup files, the config and Kbach's outputs are
  one click away, in All files (the Explorer) and Go to a file. `<head>` starts folded, and
  long lines wrap.
- **Inspect takes the code's place when the window is too narrow for three columns,** and is a
  view of its own on a phone: Result, Code, Inspect.
- **Inspect is laid out like a browser's dev tools:** the page's elements as a tree, above the
  picked one's styles. On a phone or a tablet they're tabs (Elements, Styles, Console): a tap in
  the page shows Styles, a pick in the tree stays there.
- **On a small screen, Inspect shows the page alone, as wide as the screen** (`bare`): in its
  device it would be too small to pick anything in. The page is as tall as the room above the
  panel, whose top edge can be dragged.
- **Desktop's window is resized by its edges or by typing** (`kbach-playground-window`). Dragged,
  it's drawn by styles (`drawDevice`), at the scale it had, so the edge stays under the pointer;
  let go, it fits the panel again.
- **Share makes a new link, copies it and goes to it.**
- **A change in the Inspect panel shows at once, without running the page again:** the canvas
  gets the new classes (`set-classes` in `canvas-runtime.js`) and the code is written after.
  A React Native element draws itself again with them (`__Live` in `nativeModule.ts`).

### Errors

An error covers the result, as React's dev server does: what went wrong, a hint, the code
around it with the place marked, the components it was in, and the steps that led there. A
file's name opens it at the line. The screen goes by itself once the code runs; closed, it
leaves a pill. The code's own line is marked too, and the line under the code says so.

- **It comes from the canvas** as a `problem` message (`report` in `canvas-runtime.js`). The
  reader's files run as `data:` URLs, so the runtime turns them back into file names through
  the import map.
- **The preview runs React's development build** (`importMap(extra, dev)` in `react.ts`),
  whose errors are whole sentences and name the components. Open in a new tab and the
  download don't.
- **React gives no place for a component without hooks,** so `whereWritten` looks for it in
  the code.
- **Changed JSX and TSX is read by Babel's parser first** (`syntaxError` in `script.ts`,
  loaded when needed): Sucrase accepts a tag closed with another's name. A design's untouched code
  skips it.

### Three kinds of page

| | HTML | React | React Native |
| :-- | :-- | :-- | :-- |
| Kbach comes from | The CDN script, from this site (`public/kbach/`, `withLocalCdn`) | The playground's engine, as the build plugin does it | `kbach-react-native`'s phone build, as Android and iOS run it |
| The config | `window.kbachConfig = {…}` in its own file, loaded before the CDN script | `module.exports = {…}` | `module.exports = {…}`, built into the package's module (the babel plugin's job in an app) |
| The code | `index.html` and `script.js` or `.ts` | `App.jsx` or `.tsx`, with React from esm.sh | `App.jsx` or `.tsx` with `View` and `Text`; its `index.html` is only the screen, not a tab |
| Tabs at the start | `index.html`, `script.js` | `src/App.jsx` | `App.jsx` |
| Setup files (Explorer) | `README.md` | `src/main.jsx`, `vite.config.js`, `package.json`, `.gitignore`, `README.md`; `tsconfig.json` in TS | `index.js`, `app.json`, `babel.config.js`, `package.json`, `.gitignore`, `README.md`; `tsconfig.json` in TS |
| Address in the desktop frame | `localhost:3000` (`npx serve`) | `localhost:5173` (Vite) | None: an app has no Desktop size |
| A download | The page's files | A Vite project | An Expo app |

- **Tabs are VS Code's open editors.** A tab is named by the file's path in the download
  (`projectZip.ts`). The design's main files start open; every other file, Kbach's outputs
  too (`kbach.css`, `src/kbach.css` in React, and `native-styles.js`), gets a tab when
  opened from the Explorer, Ctrl+P or the Menu. Any tab but the last closes. A tab shows the file's
  name, its folder too when there's room; the tabs scroll sideways when they don't fit.
- **The device shows once its panel is measured** (`fitted` in `DeviceFrame.tsx`), and the
  first fit has no transition: drawn earlier, it would jump from full size as the page opens.
- **The device is drawn around the page, not taken from it** (`DeviceFrame.tsx`). The
  page keeps the device's size (390×844 on a phone); the frame adds to what's drawn,
  and the whole is scaled to fit. A phone and a tablet have their status bar, home
  bar, bezel and camera; turned, a phone keeps its status bar and its camera goes to
  the left. The camera is part of the phone: the same spot on it, upright and turned.
  A web page with `viewport-fit=cover` runs under the bars like an app, as one added to
  the home screen does: `env(safe-area-inset-*)` in its CSS gives their room (the canvas
  turns it into `--kb-safe-*`). Any other web page has no way to keep clear of them, so
  it sits between the bars (and beside the camera, turned), and each bar takes
  the color of the page's edge next to it, as a phone's browser does: the canvas
  reports them and the title (`page` in `canvas-runtime.js`). That's the color seen at
  the edge's ends, with see-through layers mixed and gradients read, so a card crossing
  the edge doesn't count; pictures aren't read. A React Native app draws
  under the bars, as an app does, and the bars' text turns dark or light by what's
  behind it. A desktop is a browser window, the page's title on
  its tab, the kind's dev-server address in its bar.
- **The frames start in the reader's own system's style** (`ownSystem`): Apple's for a
  Mac, iPhone or iPad (iPhone, iPad, a Mac window), else Android's (Android phone and
  tablet, a Windows window). The switch at the preview's bottom left changes it
  (`kbach-playground-system`). Both styles start at the same page sizes, so a link lays
  out the same for every reader. Android has a second switch for its two kinds of
  navigation (`kbach-playground-nav`): gestures, its default, or 3 buttons (back, home,
  recents), which go down the right side of a turned phone. An iPhone has gestures only.
  The buttons' bar takes its clicks, so none reach an app under it.
- **A mouse drag on a phone or a tablet does what a finger's would** (`drag` in
  `canvas-runtime.js`): one way per drag, nothing on a page locked with `overflow: hidden`
  or where `touch-action` says no, and on to the page once a box is at its end. With
  Inspect on too: there a drag scrolls and only a click picks.
- **Phone and Tablet have models** (`MODELS` in `devices.ts`), a list per system, picked
  under the result (`kbach-playground-models`). Sizes are an app's units, points or dp,
  not pixels; say in the file where a new one comes from. The first model is the same
  size in both systems. A foldable has a `closed` and an `open` screen, each as it's held;
  Unfold switches them with no reload, and the app gets the new size and safe area. An
  open one can be wider than tall with no Rotate. An iPhone Duo has its bars in a column
  on the right (`rail`) until it's turned.
- **A line over the code says readers can write their own styles**, and how in each kind
  (`OwnStylesNote`), with a button for the beginner's guide, until they close it
  (`kbach-playground-own-styles`). The guide opens on how to use the playground (also from
  Guide in the header, and Menu); its second tab (`StyleGuide.tsx`: create the file, write,
  import, use, for the kind shown) is only in the playground, not in the docs: beside the
  result, or under the code where there's no room for three panes. It names the
  playground's buttons: change both together. An HTML page has
  `style.css` for it: on the page with no link, starting as the page basics (`canvasBase`),
  and kept with the reader's files (`extra`) once it's changed. Made into React, it becomes
  `src/style.css`, which `App` imports. In React they add a CSS file and import it.
- **The result is always on a device:** Desktop, Tablet or Phone (React Native has no Desktop).
  A page starts on Desktop, or on Phone where the reader's own window is a phone's
  (`PHONE_MAX`).
- **Rotate is for a phone and a tablet.** Desktop has no Rotate button and is never drawn
  turned, even after a turned phone.
- **Write each frame class in its `className`** (or a `clsx` call there), not in a
  variable: Kbach's build doesn't find classes in a string kept in a variable, so the site would have no
  CSS for them.
- **A React Native app gets the bars' room as its safe area.** `safeAreaInsets` in
  `devices.ts` is what the bars cover, the room a web page is kept out of; Playground
  puts it in the canvas's device (`CanvasDevice.safe`, sent again on a rotation or another
  phone, with no reload). `canvas-runtime.js` keeps it in `window.__kbSafeArea` and fires
  `kb-safe-area`; the preview's `react-native-safe-area-context` (`nativeModule.ts`) reads
  them: `SafeAreaProvider`, `SafeAreaView` (`edges`, `mode`), `useSafeAreaInsets` and the
  rest, with the package's names. A web page's safe area is zero: the bars are around it.
- **React Native draws what a phone draws.** `react-native` in the preview is
  react-native-web, pinned, with every style first filtered by `nativeUses`
  (`src/reference/native.ts`), so web-only classes do nothing, as on a phone. Its
  elements have style objects, not classes: the jsx runtime notes each one's classes, for Inspect.
- **The preview is sandboxed with no origin,** so `public/kbach/` needs
  `Access-Control-Allow-Origin` (set in `next.config.ts` for dev, `vercel.json` and
  `scripts/serve.mjs`). Modules made by the playground are `data:` URLs for the same
  reason.
- **On an untouched example, the switch opens the same design in that kind.** Any other page:
  between HTML and React it's converted; to or from React Native there's no conversion,
  a starter opens instead.
- **JS / TS loads an example's other files** (each `.tsx`/`.ts` ↔ its `.jsx`/`.js` twin,
  and the open tabs follow) while the code is the example as it is. Other code: to TS it
  stays as written, to JS its types come out (`stripTypes`, then Prettier), with an Undo.
- **A variant group is its classes in Inspect, and stays a group in the code:**
  `sm:(text-8xl leading-none)` is listed as `sm:text-8xl` and `sm:leading-none`, and taking
  one out leaves the other in its group (`editClassList` in `groups.ts`).
- **Inspect writes a React or React Native element's classes where they're written:** `App.jsx`
  or a component's file, at the `className="…"` with those classes (`classLiteralIn`). When
  several have them, the element's text picks one. Classes built with `clsx()`, or that
  nothing tells apart, are read-only.

### The Explorer and the reader's files

`src/components/Explorer.tsx` is VS Code's Explorer: the project's folder as a tree, with
New File, New Folder, Rename (F2), Delete (with Undo), Cut and Paste, drag and drop, and a
right-click menu. The folder
is named as the download's (the example's id, such as `atelier`, or `kbach-playground` once edited), and holds
what the download holds. A new name goes in the selected file's folder (or else the open
file's) and may hold folders (`components/Button.jsx`); one that begins with a top folder
(`src/layout`) is the whole path. The kind's own files, its setup files and
`kbach.css` are in the tree but keep their names. `native-styles.js` isn't a file of
the project, so it's under the tree, in Kbach output. It's
kept open or shut (`kbach-playground-explorer`) when it sits beside the code. A code pane
under 600px (`EXPLORER_BESIDE_MIN`: a phone, a tablet, a small split) has no room for it,
so there it covers the code until a file is picked.

- **Rows are picked as in VS Code:** a click picks one; Ctrl or ⌘ adds one (and opens
  nothing); Shift picks the run from the last one; ↑ ↓ move (Shift adds), → ← open and
  close a folder; Ctrl+A picks every row shown. The row with the focus is where a new
  file and Paste go.
- **The picked rows move together:** dragged onto a folder, or onto a file for its folder,
  or onto the space below for the top (a closed folder opens if held over it); or Cut
  (Ctrl+X, dimmed until pasted) and Paste (Ctrl+V), also in the right-click menu, which is
  the way on a touch screen. Delete takes them all. Only the reader's own files move; a
  folder can't go inside itself, and a name already there is refused (`moveInto`).
- **A move or rename updates the imports, as VS Code does** (`relocate` in Playground):
  every relative import of a moved file follows it, in the reader's files, the main
  script and index.html's `src` / `href` (`movedImports`, `movedLinks`), keeping its form
  (no extension stays none). The notice says how many files changed, with an Undo for
  all of it. A folder a file left stays, empty.

The reader's files (`extra` in `PlaygroundFiles`, by path; an empty folder is
`path/`) run as in a real project:

- **Each is a module in the preview's import map,** a `data:` URL named `@play/<path>`
  (`userModules.ts`). Relative imports, the main script's too, are rewritten to those
  names, found as a bundler finds them (no extension, `index` files). An import of a
  file that isn't there, or a file that doesn't compile, stops the page as a build
  would, and the console says why.
- **What an import gives:** a script is compiled as the main one is; CSS goes into the
  page (React Native only warns: a phone has no CSS); JSON is its value; SVG is its
  `data:` URL; any other file is its text. `ts/assetTypes.ts` gives TypeScript the same.
- **An HTML page loads them by tag** (`withUserFiles`): a `<link>` stylesheet, a
  `<script src>`, an SVG `<img>`.
- **Kbach reads their classes** as it reads the main script's (`userText`). In React, an
  import of `kbach-react` (for `clsx`) in any of them puts it in the import map, as one
  in the main script does.
- **TypeScript has them all,** synced at `/<path>` whether their editor was opened or
  not, so imports resolve with their types. The main script's path is the project's
  (`PATHS.script`), so `./components/Button` resolves from `src/App.jsx`.
- **They travel with the code:** Share (`&files=`), Bring back my last code, Undo, a
  download (at their paths) and Open in a new tab. Converting between HTML and React
  keeps them; an example brings its own, and a new React Native app starts without them.

### Rules to keep

- **The reader's code is never lost without a question or an Undo.** Opening an example,
  switching kind or leaving the page asks first (`askFirst`), but only if something was
  edited. Clear all and Start again don't ask; they can be undone.
- **The frame of `index.html` and `kbach.config.js` stays.** It's dimmed and can't be
  deleted by accident. Select all, then typing, pasting or deleting, keeps a working
  page. Pasting a whole page or config replaces the file. The playground's own edits use
  `fromOutside` to pass the lock.
- **Every keystroke draws the playground again, so keep that cheap.** An editor is made only
  when its file is first opened (`seen`), a hidden generated file isn't rewritten, and
  dragging the divider moves the panes by their styles (`fitDevice`): React gets the split
  at the end of the drag.
- **The React Native preview has its own `Animated.View`, `Text` and `Image`**
  (`FAST_ANIMATED` in `nativeModule.ts`), which write each frame to the element.
  react-native-web's draw through React at every frame. A design keeps what ticks apart
  from what doesn't: Tempo's `usePlayer` returns `position` beside `player`.
- **Picking or turning a device never reloads the page.** Phone and tablet act as touch
  screens.
- **The site's theme switch changes the preview too;** dark mode in the Menu's Result
  group changes only the preview.
- **Below 1024px, and on any touch screen,** it shows one view at a time, the result first
  (a tablet's keyboard covers half the screen too), with HTML / React / React Native beside
  the sizes instead of in the header. The editor loads when
  Code is opened, so reach it through `withEditor()`.
- **`EXAMPLES` holds only the first example** until `loadExamples()` has run.
- **Keep calling `use()` with the same promise after it's done.** React reports an error
  otherwise, and only in `next dev`.
- **A group is its flat classes wherever the playground reads classes**
  (`groups.ts`; `canvas-groups.js` inside the preview).
- **`canvasBase`'s colors stay in `:where()`,** so any class on the body wins.

### Examples

Three designs, each made in all three kinds: Atelier Nord (a studio's website), Ledger (a
finance dashboard) and Tempo (a music player). Few on purpose: each has to look finished and
work the same in HTML, React and React Native, on a phone and a desktop, in light and dark.

**A design looks the same in its three kinds, at every width.** `playground-same-design.mjs`
checks that each word is in the same place in all three, on a phone, a tablet and a wide screen:

- The same breakpoints everywhere. React Native has no grid: use rows, `flex-[…]` and widths,
  and for Atelier's work grid, places worked out in `native/lib/grid.ts`.
- What's in a sidebar on a wide screen (`lg:`) is behind a menu button on a narrow one, in
  React Native too.
- A phone can't balance lines (`text-balance`, `text-pretty`): where a line must break at a
  place, use a no-break space in every kind, or a line break in React Native.
- A finger's sizes match: `pointer-coarse:` on the web, the same size with no variant in
  React Native.
- The web kinds load Fraunces without its `opsz` axis: a phone's font file has only one.

A design is a folder, `content/playground/<id>/`:

- `kbach.config.js`: for its web kinds. `native/` has its own: the same colors, and a font
  name for each weight.
- `html/`, `react/`, `native/`: the project of each kind, laid out as on disk, its parts in
  files of their own.
- `shared/`: data, logic and React hooks the kinds have in common, copied into each
  project: into `src/` in React, beside `App.tsx` in React Native, beside `index.html` in
  HTML (the `.js` only, and no `hooks/`).

In a kind's folder:

- `example.json`: `name`, `hint`, `tags`, `lang` when it starts in TypeScript, and `shared`
  when it takes only some of the shared files (a list of them, `[]` for none).
- HTML: `index.html`, `script.js` (a module), and `components/` (custom elements, light
  DOM), `lib/`, `data/`.
- React: `index.html` (a Vite project's, used as it is: fonts go in its `<link>`s),
  `src/App.tsx`, and `src/components/`, `src/hooks/`, `src/lib/`.
- React Native: `App.tsx`, `components/`, `hooks/`, `lib/`. A row that scrolls sideways runs
  to the screen's sides, and nothing is past the edge on any phone, foldable or tablet,
  closed, open or turned.

Change a design in all three kinds. `scripts/example-folder.cjs` puts a project together
for everything that reads one: `scripts/example-loader.cjs` (a Turbopack rule in
`next.config.ts`, for `example.json?example`), the tests and the pictures. A link opens one
with `#example=<id>&mode=<kind>`. The first
example is the first one `examples.ts` imports; `examplesMore.ts` imports the rest. The
gallery shows the open kind's three, with `public/playground/<id>-<kind>.jpg` and
`<id>-<kind>-dark.jpg` (a phone for React Native).

- **Every `.tsx`/`.ts` in a React or React Native example has a twin,** `.jsx`/`.js`: the
  same code without types. A file with no twin is in both languages. Edit the `.tsx`,
  run Prettier (`content/playground/.prettierrc.json`), then
  `node tests/example-types.mjs --write`, which makes the twins. That test (in
  `npm test`) checks that each typed file has no TypeScript problems in the playground's
  settings, and that each twin is the same code without the types. An HTML example is in
  one language only.
- **`tests/example-classes.mjs` (in `npm test`) checks every class in every file** with
  the example's config, where Kbach's build reads them (`class="…"`, `className`, strings
  in `clsx(…)`). In a React Native example it also flags what has no style on a phone.
- **Write tone maps as `clsx(tone === 'x' && '…')`.** The build reads a `clsx` call's
  strings but not an object's values, and skips the compared ones.
- **No color named `base`:** `text-base` is a font size.
- **A `<dd>` needs `m-0`:** Kbach's reset leaves the browser's indent on it.
- **Every target is at least 44×44 on a finger** (`tests/e2e/playground-touch.mjs` checks
  every example on the Phone). On the web: `pointer-coarse:min-h-11` and the like grow a
  button on a touch screen only; a small link gets a hit area past its edges with an
  ::after (`tap: 'relative after:absolute after:-inset-3'`, a compose name), and things in
  a row grow up and down only (`after:inset-x-0 after:-inset-y-2.5`), so neighbors don't
  take each other's taps. Nothing may need hover there (`pointer-coarse:` shows it). In
  React Native: `size-11`, `h-11` or more.
- **Nothing reaches past the screen's sides** (the same suite checks a phone and a
  tablet): a glow, a 3D tilt or a turning shape that does is cut by a full-width
  `overflow-x-clip` wrapper around its section. Not on `<body>`: a body's overflow goes to
  the page, which still scrolls when dragged.
- **Nothing scrolls through the clock.** Each design's header stays at the top while the rest
  scrolls, in every kind, its color behind the status bar: `sticky top-0` with `pt-safe` on
  the web; in React Native it's above the ScrollView, inside the SafeAreaView.
- **Keep clear of the notch and the home bar.** A web example has `viewport-fit=cover` in
  its viewport tag, with `px-safe`, `pt-safe`, `pb-safe` (or `px-safe-or-6`: the larger of
  the two) on what reaches an edge: fixed bars, full-height drawers, the main content. A
  React Native example wraps its app in `SafeAreaProvider` and uses `SafeAreaView` or
  `useSafeAreaInsets()`, never a fixed top padding.
- **Icons come from `kbach-icons`,** never hand-drawn SVG or symbol characters:
  `<Icon>` from `kbach-icons/react` or `/react-native`, `<kb-icon>` on an HTML page
  (its `index.html` loads the package's CDN script). `variant="solid"` makes one solid
  (a play button, a liked heart), not `fill-current`. An animation goes where it means
  something and plays once or on a trigger, or loops only for something live (a heart-rate
  tile beats): a check that draws when money is sent, a heart that pops when liked (a new
  `key` replays it), a bell that wiggles on its button's hover (`trigger="group-hover"`,
  `group` on the button), feature icons that draw in view. Not a page of things that never
  stop moving. Emoji that stand for content (a dish, a workout) stay; keyboard keys (⌘K)
  stay text. A missing icon is drawn into the package, not the example.
- **Headings get `text-balance`, running text `text-pretty`** (the docs' `render.tsx` does
  the same). Not `text-balance` on a paragraph of three lines or more: it narrows every
  line and leaves a gap at the side. A badge or pill that can't fit on a phone drops words
  there (`hidden sm:inline`) rather than wrap. React Native has no `text-wrap`, so a
  native heading that ends on one word breaks its line by hand (`'…\n…'`).
- **Overlays with a backdrop lock the page behind them:** the docs use `useScrollLock`
  (`src/lib/scrollLock.ts`); a web example sets `overflow: hidden` on `<html>` while its
  drawer is open, and the drawer itself scrolls with `overflow-y-auto overscroll-contain`.
- **The site's `tsc` leaves `content/` out:** `tests/example-types.mjs` checks the examples
  with the playground's own types, since `react-native` isn't installed here.

- Use Kbach classes only. Animations come from the config, as classes.
- Kbach writes `translate-*` and `scale-*` as `transform`, so a keyframe that moves
  `transform` cancels a centering `-translate-x-1/2`. Center with flex instead.
- Use `backwards`, not `both`, or the last frame stays on top of `hover:`.
- **A React Native version looks like the web one at a phone's width,** with only what a
  phone uses. The `react-native` page lists what doesn't work there (`tracking-tight`,
  `leading-tight`, shadow colors, …). What takes its place:
  - Fonts: `useFonts` from `@expo-google-fonts/<family>`, and the screen drawn once they're
    in. A font file is one weight, so the config names each (`font-sans-semibold`), and
    every `<Text>` has a font, a `leading-*` in numbers and `tracking-[-0.5px]`.
  - Colors outside a class (gradients, SVG, `shadowColor`): `useColors().get('ink/20')`.
  - Gradients `expo-linear-gradient`, blur `expo-blur`, a fading edge `MaskedView`, charts,
    glows and outlined letters `react-native-svg`.
  - Motion: `Animated`, with `useNativeDriver: Platform.OS !== 'web'` (the preview has no
    native side). `Appear.tsx` is each design's fade-in. A sheet or a drawer stays in its
    `Modal` until it has slid away.
  - A shadow goes on a `View` with a background and no `overflow-hidden`.
  - A negative percent goes inside the brackets: `left-[-25%]`; `-left-[25%]` is dropped.

## Old versions

The newest docs are at `/<slug>`. Each stable release keeps its own copy at
`/v<version>/<slug>`, with the engine it had, listed in the header's version menu
(`VersionMenu.tsx`). An old copy says so above its header and asks search engines not to list
it.

Before the docs change for the next release:

1. `npm run docs:freeze` builds the site for that folder (`KBACH_DOCS_BASE`) and writes
   `versions/<version>.zip` (about 10 MB) and `.json`. Commit both.
2. `npm run build` unpacks every zip into `out/` as its last step.

- Betas aren't kept: only stable releases.
- **A file from `public/` is addressed through `asset()`** (`src/lib/versions.ts`), and a link
  inside the site is a `<SiteLink>`. Written by hand, either would leave an old copy.
- An old copy has no playground; its links open the newest one.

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
| `tests/content.mjs` (part of `npm test`) | Every class in an example or a `::classes` table makes CSS, every marked class is in its example, and every link inside the docs leads to a page and section that exist |
| `tests/all-classes.mjs` (part of `npm test`) | Every class and variant the engine knows has a row on "Every class" or "Every variant" |
| `tests/part-scripts.mjs` (part of `npm test`) | The scripts under the ready-made parts: TypeScript and React type-check, the JavaScript is the TypeScript without its types, no `id` is there twice, the React version has the example's classes |
| `prose.mjs` | `prose` gives an article its look back in three browsers, a class inside it wins, `not-prose` is left alone |
| `ready-made-parts.mjs` | The beginner and ready-made pages, light and dark, on a desktop and a phone: every example's text can be read (4.5 to 1), nothing goes past the side; the menu, dialog, drawer and questions open; every script does its work; the class finder finds |
| `api-reference.mjs` | Every export of the packages is on its API page (no browser needed) |
| `ai-rules.mjs` | The AI rules match the installed package (no browser needed) |
| `page-meta.mjs` | Titles, share tags, sitemap, icon, old addresses |
| `home.mjs`, `mobile.mjs`, `layout-shift.mjs` | The home page, phones, nothing jumps |
| `uninherited.mjs` | The engine: a shadow, ring, transform or filter doesn't reach the element's children, in three browsers |
| `playground-inspect-designs.mjs` | Every element of the three designs in each kind: Inspect lists real classes only, a group as the classes it stands for (`LOCKED=1` lists what can only be changed in the code) |
| `playground-devtools.mjs` | Inspect's tree and tabs, on a phone in HTML and React Native; Desktop's window resized; the Explorer's files scroll in a short window |
| `playground-inspect-drag.mjs` | With Inspect on, a drag scrolls a phone or a tablet and picks nothing; a click picks |
| `playground-speed.mjs` | Animations in the React Native preview move without drawing the app again, a file has no editor until it's opened, the divider's drag moves the panes and the device |
| `playground-sticky-header.mjs` | On Desktop, scaled down, no line of the scrolled page shows above a sticky header (the toolbar’s edge covers one screen pixel: `data-bar-edge` in `DeviceFrame.tsx`) |
| `playground-same-design.mjs` | Each design in its three kinds, word by word in the same places at 360, 390, 820 and 1280, with the menus and Tempo's player open too (`ONLY=ledger` for one, `SHOTS=1` for pictures) |
| `playground-atelier.mjs` | Atelier Nord on a small screen, in each kind: its menu, its filters in one row to swipe; the status bar and the header over its dark part, upright and turned; no Desktop for React Native |
| `playground-guide.mjs` | The guide to the playground: opened from the header, the note and Menu; each button it names is there, and its own buttons work; on a phone too |
| `playground-style-guide.mjs` | The beginner's guide to their own styles, followed step by step in each kind, by the names it gives, with the code it shows; on a phone too |
| `playground-own-styles.mjs` | The line that says readers can write their own styles, in each kind and on a phone; done as it says, their CSS file works |
| `playground-phone-feel.mjs` | In Chromium and Firefox: what a drag scrolls and what it leaves alone, the bars' colors around a web page, the 3 buttons' clicks, the iPhone Duo's camera, a mouse on Atelier's journal |
| `playground-foldables.mjs`, `tests/devices.mjs` (part of `npm test`) | The three React Native designs on every phone, foldable and tablet, closed, open and turned; the list, Unfold; the sizes and safe areas |
| `playground-errors.mjs`, `tests/errors.mjs` (part of `npm test`) | The error screen in three browsers and on a phone; the words, places and code frames in it |
| `icon-motion.mjs` | The site's own icons playing on hover, focus, a tap, a copy and in view, and not with reduced motion |
| `responsive.mjs` | Every kind of page, menu, drawer and popup on 23 screens (320 to 2560px, touch and mouse): nothing cut off, out of reach or past the side, short labels on one line, and tab rows a mouse wheel can scroll |
| `overlays-close.mjs` | Every menu, popup, sheet and drawer closes with a movement, in three browsers, and at once with reduced motion |
| `animations.mjs` | Every ready-made animation starts once when pointed at, moves, ends, and plays again on a tap, in three browsers |
| `sliders.mjs` | A slider keeps the browser's own look under Kbach's reset, colored by `accent-*`, in three browsers |
| `scroll-reveal.mjs` | Blocks and the icon browser's tiles rise in once, and nothing stays hidden |
| `icons.mjs` | The Icons page (setup and use, no list of icons: `/kbach-icons` has them) and its examples, and the examples' icons in the playground |
| `playground-*.mjs` | The playground, a file per feature; `playground-examples-work.mjs`: all nine examples open and work, on a desktop and a phone (`EXAMPLE=ledger/native` for one); `playground-touch.mjs`: every example's targets on a phone, and a React Native app's safe area |

`studio.js` has the playground's controls (`menu(p, id)`, `openFile`, `EDIT`, `allFiles`,
`problemsText`): use them, so a moved button is fixed in one place.

A new test starts from `check.js` (`check`, `pageErrors`, `siteErrors`, `finish`), as the others do.
Tests that put an HTML page in the playground use `cdnPage(body)`, since a page without
the CDN script isn't styled. On Windows, run from a path with a capital `C:`.

## When Kbach changes

1. Build the changed package and run `npm run kbach:update`.
2. Run `api-reference.mjs` and `ai-rules.mjs`. They say what's missing.
3. Check changed behavior by hand. No test can find that in the text.
