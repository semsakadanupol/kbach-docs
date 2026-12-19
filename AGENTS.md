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
4. There is no tailwind.config.js, no @tailwind, no @import "tailwindcss",
   no @theme and no @apply. Settings go in kbach.config.js
   (export default { darkMode, theme, extend }). Custom animations go in
   extend.keyframes and extend.animation and are used as animate-<name>.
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

# kbach-docs — the Kbach documentation site

The official docs: a Next.js app (App Router) styled with `@kbach/react`,
with a small Markdown reader of its own. It builds to plain files (a
static export: one HTML file per page) that any static host serves.
English only: the Khmer translation was removed on 2026-11-27 (the user
judged it not good enough); see "Routes" for what stayed of it.

**Its own repository** (github.com/semsakadanupol/kbach-docs) since
2026-11-25, split out of the Kbach monorepo with its history (the user
wanted the docs separate). Locally it's checked out at `Kbach/apps/kbach-docs`,
which the Kbach repo ignores and leaves out of its npm workspaces, so this
folder has its own `node_modules` and `package-lock.json`. It installs
`@kbach/react` and `@kbach/core-engine` **from npm**: the docs describe
the published versions, and an unpublished change in the Kbach repo isn't
visible here until it's released. After each release, raise the versions
in `package.json`; `tests/e2e/api-reference.mjs` (every export named on
its API page) and `tests/e2e/ai-rules.mjs` (the AI rules) then say what
the docs still lack. The playground's kbach.css tab and its completions use
`@kbach/react/tools` (react 1.1.0+), the same code as the build plugin and
the VS Code extension, never a copy.

History: until 2026-11-19 the docs were a Vite app (`apps/docs`), with a
homemade router and prerender script the user found hard to change and
review. They moved to Next.js, into this app, which the user made with
`create-next-app` and `npx @kbach/cli init` (so the docs are set up the way
they tell readers to). Its `next.config.ts`, `postcss.config.mjs` (made ESM so ESLint accepts its file reads),
`tsconfig.json` and ESLint config are that setup, with only what the docs
need added.

```sh
npm run dev        # http://localhost:3000, live as you edit
npm run build      # out/
npm run start      # out/ at http://localhost:3000, as a static host serves it
npm run typecheck  # TypeScript
npm run lint       # ESLint
```

## To change… edit…

| To change | Edit |
| --- | --- |
| A page's text | `content/<slug>.md` |
| The sidebar's order and sections | `NAV` in `src/lib/docs.ts` |
| The home page | `src/components/Landing.tsx` |
| The header, phone menu, footer | `src/components/site/Header.tsx`, `MobileNav.tsx`, `Footer.tsx` |
| The footer's buttons under its description (GitHub, npm, Report an issue, Playground; 2026-12-06, the user: GitHub alone looked "lonely") | `ELSEWHERE` in `Footer.tsx` (`ul[aria-label="Kbach elsewhere"]`; `home.mjs` checks the row) |
| The footer's "Built with" row (what the site is made with) | `BUILT_WITH` in `Footer.tsx` (marks: `TOOLS` in `BrandIcon.tsx`, kept out of `BRANDS` so code tabs don't pick them up) |
| A docs page's layout (sidebar, title, "On this page") | `src/components/site/DocPageView.tsx` |
| A code block, and its npm / pnpm / yarn / bun tabs | `src/components/CodeBlock.tsx` (`CodeTabs`: the tabs scroll in a row of their own beside the pinned copy button, and their logos show only when the row has room, `@container` + `@min-[14.5rem]:`; on a phone they ran past the edge, 2026-11-28; `tests/e2e/install-tabs.mjs` checks 320, 360 and 390px) |
| The 404 page | `src/components/site/NotFound.tsx` |
| `<html>`, font preloads, tab icon, the no-flash theme script | `src/components/site/RootDocument.tsx` |
| The font files (served by the site, not Google) | `public/fonts/` (with their OFL licenses), `src/styles/fonts.css` |
| A brand mark (React, npm, …) | `scripts/brand-marks.mjs`, then run it (writes `public/brand/*.svg` and `src/components/brandMarks.generated.ts`) |
| Page titles, descriptions, share tags | `src/lib/metadata.ts` |
| How a Markdown block looks | `src/markdown/render.tsx` (reading it: `src/markdown/parse.ts`) |
| A `::name` component in a page | `src/components/registry.tsx` |
| The playground | `src/components/Playground.tsx`, `src/playground/` |
| The site's colors and fonts | `kbach.config.js` |
| Page-wide CSS with no class (scrollbars, selection) | `src/app/globals.css`, below the markers |
| GitHub links ("Edit this page") | `src/lib/site.ts` |

## How it fits together

- **Routes** (`src/app/`): one folder per address, the Next.js way. Every
  page is at the root since 2026-11-27 (the user: "remove en"): `/` is the
  home page, `/<slug>` a docs page, `/playground`, `/search.json`.
  `layout.tsx` is the one root layout; `page.tsx` the home page;
  `[slug]/page.tsx` the docs pages (the static routes beside it, such as
  `playground/` and `sitemap.xml/`, win over a slug, so no content file
  may take one of their names).
  - History: 2026-11-19 to 2026-11-27 every page was under its language,
    `/en/…` and `/km/…` (`[lang]/`, with a `(start)/` page at `/` that
    picked one). Khmer went first, then the `/en`.
  - `not-found.tsx` — `404.html`, for any other address. Before
    anything shows, it drops a leading `/en` or `/km` from the address
    (`/en/installation`, `/km/installation`, `/en`) and opens that page,
    keeping `?tab` and `#section`. `vercel.json` also redirects
    `/:lang(en|km)` and `/:lang(en|km)/:path*` permanently (a 308), so
    search engines move to the new addresses; the 404 script covers any
    other host and local `serve.mjs`. It's inside the root layout like
    every page (`NotFoundPage` in `components/site/NotFound.tsx`). Until
    2026-12-01 it was `global-not-found.tsx` (its own `<html>`, under the
    experimental `globalNotFound`), and in `next dev` that page reloaded
    itself without end ("HMR hash mismatch" from Next 16.4's dev server,
    about six times a second), which also looked like the site freezing.
    And `next.config.ts` sets `output: 'export'` for builds only: with it,
    `next dev` answered an unknown one-part address (`/nope`) with a 500
    ("missing param … in generateStaticParams()") instead of the 404 page.
    The page opens with a cartoon (`RobotScene` in NotFound.tsx, 2026-12-01):
    "4", a dashed place for the 0, "4", and a small robot jumping to push
    the gold 0 back in. A click puts it in for good, and the robot keeps
    celebrating: it hops on a loop and stars keep popping (2026-12-06, the
    user: "make it keep celebrating"; before, the 0 fell out after 2.2s and
    the robot went back to trying). The motion is Kbach classes
    (`motion-safe:animate-nf-jump` …) with the keyframes in this site's
    `kbach.config.js` (`nf-jump`, `nf-shadow`, `nf-sweat`, `nf-slot`,
    `nf-blink`, `nf-hop`, `nf-hop-shadow`, `nf-pop`); with less motion
    asked for, it's a still picture. `docs-site.mjs` checks it jumps, the
    click, and that the celebration is still running 4s later.
  - `llms.txt/`, `llms-full.txt/`, `robots.txt/`, `sitemap.xml/` — files
    made at build time (route handlers)

  The route files are a few lines each: they call the shared code in
  `src/app/_site/` (a `_` folder is not a route).
  `home.tsx`, `doc.tsx` and `playground.tsx` there say what each kind of
  page is (`search.ts` the search index); `layout.tsx` wraps every page.
  They're separate files on purpose: Next.js loads the code of every
  client component a route's server files import, shown or not, so while
  one `pages.tsx` held all three (until 2026-12-17) the home page
  downloaded the docs pages' and the playground's code.
- **Server and browser.** `src/lib/content.ts` reads `content/` from disk
  at build time (server only). The browser never reads files: each page
  gets its own parsed Markdown as a prop, every page gets the docs' page
  names through `SiteDataProvider` (`components/site/SiteData.tsx`), and
  search loads `/search.json` when it first opens.
  Components marked `'use client'` run in the browser too; anything that
  reads `window` or `localStorage` does so in an effect, after the page
  starts, so the built HTML and the browser's first render agree.
- **Links.** Links inside the site are `<SiteLink href="/installation">`
  (`components/SiteLink.tsx`, a Next.js `Link`). A link fetches its page
  when the pointer comes over it, it gets the focus or a finger touches
  it, not when it scrolls into view (`prefetch={false}` plus
  `router.prefetch`, 2026-12-17): Next.js's default fetched every page
  linked on the screen as the page loaded, on the home page about 30
  requests and three scripts. A page's address is
  `hrefFor(slug)` in `src/lib/docs.ts` (`/` + slug). The interface's words are plain English in the components: the
  translation layer (`useT()`, `src/lib/km.ts`, `locale.ts`, `i18n.tsx`)
  went with Khmer. To bring a language back, git history has it all (the
  last commit with it is the one before Khmer's removal).
- **The site frame.** `components/site/Shell.tsx` is around every page: the
  header, phone menu and search, Ctrl+K, the page-change bar, the browser
  bar's color, and jumping to a `#section` after a page opens. The
  playground gets none of it (full screen). The header (`site/Header.tsx`)
  ends with the theme and GitHub at the far right, on the
  home page and the docs alike; it has no Get started button, and neither
  has the home page's phone menu (both removed 2026-11-27: the hero has
  one).
- **CSS.** `src/app/globals.css` has the two Kbach markers: Kbach's
  PostCSS plugin (`postcss.config.mjs`) fills them on every build from the
  classes in `src/` and `kbach.config.js`; nothing generated is committed.
  Below the markers, a few hand-written page-wide rules (scrollbars,
  selection). `src/styles/motion.css` and `editor.css` are
  plain CSS (the plugin leaves files without markers alone). The plugin
  scans `className=`, `clsx()`-style calls and template literals, not
  plain strings: a class kept in a `const x = "..."` gets no CSS (write it
  as a template literal).
- **Phones (2026-11-26).** Kbach's `hover:` only applies on a device that
  can hover, so every `hover:` color, background, border, underline, shadow
  or opacity has an `active:` twin with the same value (`group-hover:` →
  `group-active:`), the look a finger gets while it presses; a card that
  lifts on hover gets `active:scale-[0.98]` instead. Write the twin with
  every new `hover:` style. The browser's own tap flash is off
  (`globals.css`), and `Shell.tsx` listens for `touchstart` because iOS
  Safari applies `:active` only then. Tap targets are 44px on a touch
  screen (`pointer-coarse:size-11` on the header's buttons; "Copy code"
  keeps its 28px look with an invisible `pointer-coarse:before:-inset-2.5`
  ring). The phone menu closes with a swipe to the left
  (`useSwipeToClose` in `MobileNav.tsx`). A docs page's header rises in
  line by line (`motion-safe:animate-[kbd-fade-up_…]`, the line under it
  `kbd-grow`), while the body only fades so `#section` links land right.
  `tests/e2e/mobile.mjs` checks all of it (headless Chromium never sets
  `:active` from an emulated touch, so the press is checked with a pointer).
- **Scroll reveal (2026-11-26, reworked the same day).** Every block of a docs
  page (`[data-prose] > *`) and the home page's `[data-reveal]` blocks
  (`<Reveal>` in `Motion.tsx`, or the attribute) rise in when they're on
  screen, and only then: the first screen as the page opens (top to bottom,
  after a docs page's header), the rest the moment any part of one shows
  (the user wanted even a sliver at the bottom of the screen to play).
  `components/scrollReveal.ts`, started by `Shell.tsx` for each page, plays
  `element.animate` (40px up and faded in, 0.8s) the same way in every
  browser. So the first screen doesn't show, hide, then animate,
  `RootDocument.tsx` marks the page before the first paint
  (`data-kb-reveal`) and `motion.css` holds blocks hidden until revealed
  (`data-revealed`); without JavaScript or with reduced motion there's no
  mark, and if the reveal never starts the mark goes after 3s. A
  MutationObserver catches blocks mounted later. The cleanup only stops
  watching (React's dev mode starts each effect twice; showing the waiting
  blocks there once showed the whole page at once). On the dev server the
  console says whether it runs. Earlier the same day it was a CSS
  scroll-driven animation (`animation-timeline: view()`) with a script for
  Firefox; the user couldn't see it work and asked for a full rework. Only
  reveal a block with more page after it (the footer at least). A page
  opened at a `#heading` fades its first screen in without moving it: the
  browser scrolls to the heading while the blocks are still 40px down, and
  rising left the heading 40px too high (`docs-site.mjs`' deep-link checks
  caught it).
  `tests/e2e/scroll-reveal.mjs` records every `animate` call and checks, at
  6 screen sizes in Chromium and 4 in Firefox, that the first screen rose
  on load, nothing below the screen ever played, and nothing is left faded.
- **`?raw` imports** give a file's text (`next.config.ts`'s Turbopack
  rule, `scripts/raw-loader.cjs`): the playground's example and the script
  it puts in its canvas.
- **`scripts/fix-windows-export.mjs`** runs after `next build`. Next.js
  16.3 and 16.4 write the static export's link-prefetch files as folders
  on Windows (`__next.!x/$d$slug/__PAGE__.txt` instead of
  `__next.!x.$d$slug.__PAGE__.txt`: `path.relative` gives backslashes, and
  only `/` is turned into `.`), so every prefetch was a 404. The script
  gives them their flat names; on macOS and Linux it does nothing. Check
  after a Next.js upgrade whether it's still needed (`collectSegmentPaths`
  in `next/dist/export/index.js`).
- **`scripts/inline-css.mjs`** runs after that (2026-12-17). Each built
  page gets its CSS in a `<style>` tag instead of waiting for the
  stylesheets, and only the rules it can use: a rule stays when every
  class in its selector (outside `:not()`/`:is()`/`[…]`) is written in the
  page's HTML or in a script it loads, now or later (lazy chunks are named
  inside other chunks as `"static/chunks/….js"`; the class table's copy
  button is in one). About 95 KB a page of the 141 KB
  sheet. The `<link>`s stay, because React looks for them when it starts
  and would add its own; they're `disabled` (not applied, not counted as
  unused) and `media="print"` (Chrome's preload scanner fetched a merely
  disabled sheet at top priority; for print it doesn't);
  `src/lib/fullCss.ts` (from `Shell.tsx`) turns them on at the first
  scroll, touch, key or mouse movement, so a page opened from a link (no
  new HTML) has every rule. Next.js's `experimental.inlineCss` was tried
  and dropped: it copied the whole CSS twice more into the page data
  (120 KB of HTML became 560 KB) and the page was busy far longer. A
  class the purge can't see (built from pieces at run time, `'bg-' +
  color`) gets no rule until the full sheet is on; write whole class
  names. Only `npm run build` runs it: `next dev` serves plain links.
  It was checked (2026-12-17) by comparing every element's computed style,
  `::before` and `::after` included, with the purged CSS and with the full
  sheet, on all 59 pages, light and dark, 1350 and 412px wide: no
  difference.
- **Speed (PageSpeed, 2026-12-17; the user: "fix all red and yellow").**
  Besides the two scripts above:
  - Fonts are files of the site (`public/fonts/*.woff2`, Google Fonts'
    latin and latin-ext cuts of Geist, Geist Mono and Fraunces, OFL;
    `src/styles/fonts.css`), and `RootDocument.tsx` preloads the three
    latin ones. The Google stylesheet was a blocking request to two more
    servers.
    Cut to the weights `fonts.css` declares by `scripts/fonts.py --files`
    (Python, fonttools; run by hand, not in the build).
  - Nothing moves when those fonts arrive (2026-12-18; PageSpeed's
    "layout shift culprits", 0.105 for the home headline). `fonts.css`
    also declares the reader's own fonts (Georgia, Arial, Roboto, Noto
    Serif, DejaVu…) as "… Fallback" families with `size-adjust` and
    `ascent`/`descent-override`, so a line takes the same room in them;
    `kbach.config.js` lists them after the real font. And the headline has
    its own little font inside the CSS, `src/styles/hero-font.css`
    (`font-hero`): **after changing `HEADLINE` in `Landing.tsx`, run
    `python scripts/fonts.py`**. `tests/e2e/layout-shift.mjs` holds the
    fonts back, checks the shift on five pages, and that no letter of the
    headline is missing.
  - The playground on a phone (2026-12-18; PageSpeed 56: LCP 4.7s, CLS
    0.418, 2.9 MB). `KbachEditor` is a chunk of its own (`CodeEditor.tsx`),
    and the editors and the TypeScript service start when the code is first
    on screen (`editorsOn` in `Playground.tsx`): on a phone, when Code is
    opened (`PhoneBar` fetches the editor as the finger lands). So an
    editor's ref can be null: reach one with `withEditor()`, which waits for
    it. `rootWidth` is known in the first render. `PlaygroundLoadingText` is
    one element from the built page until the preview's first page
    (`onShown`; or until Code or Console covers the preview), beside the
    outline on purpose: redrawn with it, it never counted as painted.
    `projectZip.ts` loads at the first Download. The built page's outline picks its layout with CSS
    (`auto` in `PlaygroundLoading.tsx`). `loadPlaygroundEngine()` runs its
    two `init`s one after the other, or each fetches the 184 KB engine.
    `tests/e2e/playground-phone-load.mjs` covers all of it. A test on a
    phone's width can't wait for `.cm-content` to know the playground is
    ready: wait for "Loading the playground…" to go.
  - The playground's first page, second round (2026-12-18; PageSpeed 95:
    CLS 0.105, TBT 140ms). An HTML page starts with Kbach's CSS
    (`canvasDocument`'s `first`, a `<style id="kb-first">`), so it isn't
    drawn unstyled and then moved when the CDN's engine arrives; see "HTML
    mode is a plain page". And less runs at the start: the examples after
    the first are `examplesMore.ts`, loaded by `loadExamples()` (the gallery,
    a link with `#code=`/`#example=`, saved code: `needsExamples()` in
    share.ts, waited for by `Playground` around `PlaygroundPage`), so
    **`EXAMPLES` holds only the first until then**. (`Playground` goes on calling
    `use()` with the same promise after it's done: skipping it then is an
    error React reports only in `next dev`, so no browser suite sees it); `@kbach/react`'s bundle
    loads for React code that imports it (`kbachModuleUrl` is async); the
    HTML parser behind the inspector loads when Inspect is first on
    (`loadSourceParser`; `sourceTree` gives nothing before);
    `warmRules()` asks the engine for the page's classes a few at a time;
    and the panel's and the window's sizes come from their ResizeObservers
    alone (reading them in the layout effect too drew everything twice).
    `tests/e2e/playground-first-page.mjs` covers it.
  - The logo is WebP (`public/kbach-logo-*.webp`, made from the PNGs,
    which stay for the tab icons and share cards), `loading="lazy"`: React
    preloads every `<img>` otherwise, the hidden theme's one included.
  - Brand marks are a CSS mask over `/brand/<name>.svg` (`BrandIcon.tsx`),
    not inline paths from simple-icons in both the HTML and the JS.
  - `CopyButton` is its own client file, so the home page doesn't load
    `CodeBlock.tsx`'s highlighter.
  - The home page's sections have `[content-visibility:auto]` with
    `contain-intrinsic-size`, so the browser lays out only what's near the
    screen; it saved 100–300ms of blocking time on a throttled phone. Not
    the last section (`<Section last>`) nor the footer: a jump to the end
    drew them at their real height and left the reader about 700px short
    of the bottom. `BackToTop.tsx`'s ring also follows the page's height
    (a ResizeObserver), not only scrolling.
  - The scroll reveal uses one IntersectionObserver, no
    `getBoundingClientRect` (each call forced a layout while the page
    started). A waiting block before one that comes on screen, in the
    page's order, is just shown: after a jump over sections the browser
    hasn't laid out, the observer never reports their blocks. The first
    screen is played by `RootDocument.tsx`'s before-paint script as soon
    as the HTML is read (DOMContentLoaded, one IntersectionObserver
    report), not after React starts: the same rise as `scrollReveal.ts`
    (keep the two alike), which then skips what it revealed.
  - A code block's package-manager tabs: `role="tablist"` is on the tabs'
    row, not the bar that also holds the copy button (a tablist may hold
    only tabs; PageSpeed's accessibility check).
  - `next.config.ts` points Next.js's legacy polyfills
    (`../build/polyfills/polyfill-module`) at an empty file
    (`src/lib/no-legacy-polyfills.js`): every browser the site supports
    has them. And `KBACH_VERSION` comes in as an `env` value read from
    `node_modules/@kbach/react/package.json` at build, rather than by
    importing that package.json into the browser code.
  - `vercel.json` sends long cache headers for `/_next/static/`,
    `/fonts/`, the logos and `/brand/`.
  - The `faint` text color is darker (`#626d73` light, `#8a999f` dark) so
    it passes AA contrast on page, panel and card; the search button
    names its shortcut with `aria-keyshortcuts` and shows the keys with
    CSS (`after:content-[attr(data-keys)]`), so its label and visible
    text agree.
  Measured locally with Lighthouse 13.9: the home page mobile 96–98,
  desktop 99; accessibility, best practices and SEO 100 on the pages
  checked. What's left in a PageSpeed run:
  - "Reduce unused JavaScript", about 47 KB inside React DOM and Next.js's
    router, which every page needs.
  - "Missing source maps" on pages with the live engine: the flagged file
    is `@kbach/core-engine`'s WebAssembly, which can't have one (JS source
    maps were tried, `productionBrowserSourceMaps`, and dropped: they
    cleared only the JS lines).
  - A docs page on a phone scores about 73, with LCP about 5s in the lab:
    its first screen rises in (the reveal), and Lighthouse's phone estimate
    counts a block that starts at opacity 0 only once it shows, after the
    scripts. Without the opening animation (reduced motion) the same page
    scores 94–95, LCP 0.8s. Kept as it is unless the user decides
    otherwise.
  - Keep `@kbach/core-engine` at the exact version `@kbach/react` depends
    on (`npm ls @kbach/core-engine` says "deduped"): with only
    `@kbach/react` on a beta, its own engine came in beside the site's,
    and docs pages loaded the 558 KB engine twice. Both are on the 1.1.2
    betas since 2026-12-18 (the user's choice), so the header shows a beta
    version until 1.1.2 is released.

## Pages

- **Sections** (2026-11-17): Getting started (introduction, installation,
  quick-start, editor-setup), Core concepts (how-it-works, utility-classes,
  variants, colors, dark-mode, dynamic-classes), Platforms (web,
  react-native, plain-html), Utilities (21 pages: 15 utility pages, then
  the 6 variant pages states, position, pseudo-elements, group-peer-has,
  media-queries, attribute-variants), Customization
  (configuration, theme-colors, spacing-scale, screens, fonts, container,
  animations, compose: since 2026-11-29 every key of kbach.config.js has a
  page, and configuration's "Every setting" table lists each with its page;
  `darkMode` is explained on dark-mode. The spacing page is `spacing-scale`
  because `spacing` is the padding/margin utilities page), API reference, Help (common-mistakes, ai-assistants, coming-from-tailwind,
  troubleshooting, faq). `content/playground.md` is the playground page,
  outside the sidebar.
- **Written for beginners** (2026-11-30, every Utilities page; Customization
  and the variant pages since 2026-11-29; 2026-12-01 the rest: Installation's
  "Before you start" picks a tab, needs Node.js and creates a project; React
  Native's "Three things to know first"; Troubleshooting's "another class
  wins", plain headings and groups entries): assume the reader has never
  used Tailwind or Kbach. A page opens with what the thing is and why
  you'd want it, then one small example with a "Read it as:" line in plain
  words. Most have an "I want to…" table (`{#i-want-to}`) mapping a task to
  classes. Each section says what the property does and when to reach
  for it before its `::classes` table, a preview is followed by a line
  saying what to look at, and the page ends with "Putting it together"
  (`{#putting-it-together}`): a real component, its markup, and a bullet
  per idea. Platform limits are stated where they bite (checked with
  `resolve_style_json`, not assumed), and so is what the reset does (no
  body font, headings at text size, links without color or underline,
  lists without markers, buttons with a pointer cursor). The API reference
  pages open by saying you don't need them to get started. Keep every
  section heading's text (and so its anchor) when rewriting, since other
  pages link to them.
- **Moved pages:** `/cdn` → `/plain-html`, `/tailwind-differences` →
  `/coming-from-tailwind`, `/spacing-screens-fonts` → `/spacing-scale`
  (`REDIRECTS` in `src/lib/docs.ts`). A page split into several keeps its
  old `#section` links too: `SECTION_REDIRECTS` sends
  `/spacing-screens-fonts#fonts` to `/fonts` (and `#screens`, `#container`,
  `#spacing` to theirs), in `DocPageView.tsx`'s redirect effect. A static
  export has no server redirects, so the old address is a real page that
  shows the new one, marked `noindex`, and the browser then replaces the
  address.
- **Utility tables:** `::classes …` lines in a page, generated live by the
  engine (`src/components/ClassTable.tsx`). Classes in ` ```preview `
  blocks are safelisted into the CSS by `postcss.config.mjs`. The frame
  (`ClassTableFrame.tsx`) carries `data-class-table`, so tests find these
  tables and not a page's hand-written ones. Below `sm` each row is stacked,
  the class above its CSS at the full width, and the header is hidden
  (2026-12-01: side by side, a phone cut the CSS to "touch-ac…"). A long
  value opens and closes from a tap on its text (not the end of a text
  selection, so it can be copied) or from its arrow, a 44px target around a
  24px look (`after:-inset-2.5`). `tests/e2e/reference-table.mjs`.
- **Tabs on a page** (`:::tabs`, Installation): the shown tab is the URL's
  `?tab=`, else the tab holding the URL's `#anchor` (`useActiveTab`'s
  `anchors`, each tab's section ids: `/installation#next-groups` opens
  Next.js; 2026-12-01, before it stayed on Vite where that section isn't),
  else the remembered one. `tests/e2e/install-tabs.mjs`.
- **Mouse-draggable rows:** a preview element marked `data-drag-scroll` can
  be dragged with a mouse (`src/lib/dragScroll.ts`, wired in `Preview.tsx`),
  the same attribute as the script Interactivity prints for a reader's own
  page. On release it glides to an item (the next one after a flick, else
  the nearest) and only then turns snapping back on: turning it on at once
  made the browser jump to the nearest item in one frame. The Playground's
  touch pan does the same (`settle` in canvas-runtime.js).
  `tests/e2e/drag-scroll.mjs` also runs the printed script as copied.
- **"Web only" marks** in those tables: each class also goes through
  `resolve_style_json` (the engine's React Native output, the same Rust
  code the Android build runs), and `src/reference/native.ts` decides
  whether any property it returns is one React Native really uses, with a
  value it accepts. The engine sometimes returns properties React Native
  ignores (`float`, `columns`, `order`, `display: grid`, `"16px"` strings,
  `fontFamily: ui-sans-serif`), so "the engine returned something" isn't
  enough. A table where every class is web only gets one note above it.
  Classes with a variant (`md:`, `hover:`) get no mark. The iOS / Expo Go
  JavaScript engine differs from Android on a few classes (`object-*`,
  `w-3xs`/`2xs`/`xs` and the same sizes on min-w/max-w/basis); those are
  listed by hand on the React Native page, `#ios-and-expo-go`.
- **"Last updated"** under each page is its file's last commit date
  (`src/lib/content.ts`, one `git log` at build time); a file not
  committed yet shows its modified time.
- **Back to top (home page 2026-11-27, docs pages too):** `components/site/BackToTop.tsx`,
  in `HomePage.tsx` and `DocPageView.tsx`. A round button fixed bottom right, shown once the
  reader is a screen down (hidden, it's `aria-hidden` and out of the tab
  order), with a gold ring that fills with the scroll (set on the SVG
  circle in a rAF, not through state). It scrolls up smoothly (at once with
  reduced motion) and focuses the header's first link. Docs pages have
  it on every screen (2026-12-02, the user: "you forget back to top button
  in docs page like leading page"); the "On this page" column's plain
  "Back to top ↑" link was removed then, so there's one, not two. On docs
  pages it's rendered after `DocsLayout`, not inside its `<main>`: main is
  `isolate`, so a button inside it stacked under the "On this page" column
  from xl and couldn't be clicked.
  `tests/e2e/back-to-top.mjs` checks it.
- **Home page:** `src/components/Landing.tsx`, reworked 2026-11-19 after
  the user found the page before it "uses the same thing over and over"
  (a card grid in every section). It shows the engine instead of
  describing it, and each section has its own form: the hero (headline,
  Get started, the playground as a text link, `npx @kbach/cli init`, the
  "Works with" map beside it), then a class read word by word; all 26
  color families × 12 shades as one strip; a terminal with the build
  plugin's unknown-class warning beside where mistakes get caught; three
  platform columns split by rules; the docs as a numbered table of
  contents (each part shows 5 pages; a part that would hide 2 or more has
  "Show N more"); one large closing link. Keep it that way: a new section
  gets a form of its own, not another card grid.
  The closing (2026-12-06, the user asked to improve it, with an arrow
  that keeps moving on hover): the large "Start with the introduction"
  link on one panel (`[data-closing]`, gold and bronze glows), a gold
  eyebrow, a line on what the introduction covers, and pill links to the
  playground and GitHub. So it reads as a link (the user, the same day:
  "make easier to know it is clickable"), the arrow sits in a filled gold
  circle, and a 4px gold line grows under the words from the middle out to
  both ends while it's hovered, focused or pressed (`[data-underline]`: a
  `bg-[linear-gradient(…)]` whose `bg-[length:0%_4px]` →
  `bg-[length:100%_4px]` at `bg-[position:50%_100%]`, with
  `box-decoration-clone` so each wrapped line grows from its own middle).
  The arrow runs `animate-nudge` (keyframes in the
  docs' `kbach.config.js`) on a loop while the link is hovered, focused or
  pressed, behind `motion-safe:`, so reduced motion keeps it still.
  `home.mjs` checks the underline, the loop, that it stops, and reduced motion.
  "Like a ruler" (the user, 2026-11-19): every section after the hero goes
  through `Section` in Landing.tsx (a line above, 96px above and below, the
  same heading block, 48px to the content), the header, sections and footer
  share their edges, and things side by side line up through CSS subgrid
  (`lg:row-span-4 lg:grid lg:grid-rows-subgrid`: the install commands on
  one line). The docs layout has the
  header's side padding (`lg:px-8`). The 404 page is a page of its own,
  no sidebar, its text and footer centered under the header (2026-12-01).
  `home.mjs` measures all of this at 1440px.
  The hero's "One class, three outputs" diagram (one class with lines to
  its web CSS, React Native style object and HTML script) was removed on
  2026-12-01 at the user's word ("remove this will look better"); the
  platform columns further down already show the three outputs. A wrapped
  code sample breaks an address after a "/" (`Runs` in CodeBlock.tsx: the
  CDN address ran out of a panel at 1024px).
  "Works with" is a map beside the headline (`src/components/WorksWith.tsx`,
  2026-11-19): the engine in the middle, its three packages, the seven
  setups, each a link. Pointing at or tabbing to one lights its path back
  to the engine (a moving gold dash, `kbd-flow` in motion.css) and says
  under the map how Kbach plugs in there. Node positions are hand-placed
  % of the box (square; 3:4 on a phone, for room between the labels
  stacked on each side) so it balances: web on the left, React Native and
  the plain page on the right. The web side's four lines fan out four ways
  (React and Vite to the left, Next.js and PostCSS toward the middle):
  until 2026-12-01 the four stood almost in one column and the lines to
  Next.js and PostCSS ran through React and Vite. A label's width depends on the font and
  the reader's text size, so the map also measures: after it
  draws and on any resize, a label that would cross the box's edge, or a
  package label that would touch the engine, is nudged back, and the
  lines run to the labels' measured middles (`Fit` in WorksWith.tsx).
  `home.mjs` checks fit, overlap, line ends, and that no line runs within
  6px of a label it doesn't join, at 320px and with 20px text, plus the
  lit lines and the links. Trap: Kbach's base
  reset keeps the browser's `<figure>` margins (40px each side), which
  pushed both hero diagrams off center; give a `<figure>` `m-0` (or `mx-0`). No live class demo in the hero
  (trying classes is the playground's job).
  Everything it shows is real, and `tests/e2e/home.mjs` checks it: the
  outputs against `generate_css` / `resolve_style_json`, the words against
  the engine, the warning against `unknownClassWarnings.ts` and
  `suggest_class`, the contents against `NAV`. Change the hero class
  (`HERO_CLASS`) and its outputs together. The samples are plain strings
  on purpose, so the plugin doesn't scan them as the page's own classes.
- **Playground editor tabs:** the reader's `index.html`, script and
  `kbach.config.js` (React: `module.exports`; HTML: `window.kbachConfig =`,
  see "HTML mode is a plain page"), then two read-only outputs: `kbach.css` (what the
  build plugin writes) and `native-styles.js`
  (`src/playground/nativeStyles.ts`): one style object per distinct class
  list, from `resolve_style_json` with the playground's theme, at the
  picked device's width (390 when the preview fills the panel) and the
  preview's light/dark. Properties are sorted with
  `src/reference/native.ts`: one React Native doesn't have is listed as
  "ignored", and a class with nothing at any width, mode or press is
  "web only". `hover:`, `focus:`, `disabled:`, `data-*:` and `aria-*:` are
  stripped before that check, because `@kbach/react-native`'s JSX runtime
  applies them from props, not the engine. The web theme's default
  `surface` color is removed too, since `@kbach/react-native`'s defaults
  don't have it.
- **Inspector Design tab (2026-11-26).** The Inspector opens on Design
  (`components/DesignPanel.tsx`; it remembers Design or Details): controls
  for colors (a family, then shades 1–12, plus the config's single
  colors), spacing, shape, text and layout, in a state (Always, Hover,
  Dark, md+ = the variant written in front). `src/playground/design.ts`
  says which class each control owns (a color control only owns classes
  the engine says set a color, so `bg-cover`/`bg-linear-to-r` are safe) and
  what a change takes out and puts in; `tests/design.mjs` (`npm test`, Node
  runs the .ts directly) checks it. Every class edit, Design or the Details
  list, goes through one `editPickedClasses` in Playground.tsx: index.html's
  attribute (`setClassesInSource`), or in React mode the one
  `className="…"` in App.jsx with exactly the element's classes
  (`classLiteralFor` in react.ts; none or several, as with `cn()`, is
  read-only with the reason). `tests/e2e/playground-design.mjs`.
- **Variant groups in the playground (2026-12-01).** Before, a group got no
  CSS in the preview and the checks flagged its pieces (`hover:(bg-blue-7`,
  `underline)`), with a Fix all that would break the code. Now a group is
  its flat classes everywhere the playground reads classes:
  `src/playground/groups.ts` (`flatClasses`, `flatHtml`, `fixInGroups`,
  `writtenFix`, on `classesWithOffsets` from `@kbach/react/tools`) flattens
  index.html for the canvas and the morph, `classesInHtml` and
  `scriptCandidates`. Inside the canvas, `canvas-groups.js` (a plain-JS port,
  inlined before the runtime) is run by the runtime's MutationObserver
  callback before the browser paints, for what React or a script writes.
  The editor's `classRanges` gives each class's flat name at the text
  written for it, so the check, the swatch, hover and completion work
  inside a group, and a fix (the lint's, Fix all's) is written without the
  group's variants. The Inspector edits a grouped list as its flat classes
  and writes them back flat. Compose names need nothing of their own:
  `resolveKbachConfig` keeps `compose`, and React mode's CSS is the
  playground's engine. An HTML page's CSS is the CDN script's (`latest`),
  which has compose from 1.1.1. `tests/groups.mjs` holds both expanders to
  the engine's `expand_groups`, and `tests/e2e/playground-groups.mjs` checks
  the canvas, the checks and Fix all, and React mode with compose.
- **The device view (2026-12-01, the user: "change all mobile view with
  touch and the screen rotate correctly").** Phone and Tablet are touch
  screens (`canvasDevice.touch` in Playground.tsx); Desktop has a size and a
  mouse; Fill is the panel. The canvas gets the device on its runtime tag
  (`data-device="touch,landscape,w,h"`, before the reader's script) and a
  `device` message on a change, so picking or rotating never reloads.
  canvas-runtime.js then: rewrites each `@media` with hover or pointer
  features (and `matchMedia`) as a touch screen answers, each feature
  becoming an always-true or always-false condition so the rest of the query
  still counts (the same pass as the moon button's `prefers-color-scheme`,
  `schemeRules`/`emulateQuery`, the CDN script's insertRule rules included);
  shows a round cursor and no scrollbars; pans on drag (the box under the
  pointer that scrolls that way, else the page; a flick; scroll snapping off
  while dragging; the click after a pan swallowed; fields keep the mouse);
  and answers `screen.width`/`height`, one `screen.orientation` object (its
  `change`, and `orientationchange`, fire on a turn), `window.orientation`,
  `navigator.maxTouchPoints` and `ontouchstart`. Rotate turns the device:
  the new size at once, drawn turned back 90° at the old size, then upright
  (`useLayoutEffect` on `landscape`; reduced motion skips it). Before, the box
  stretched while the page inside had already jumped. The size label says
  "touch". `tests/e2e/playground-device.mjs`.
- **React mode (2026-11-26).** The top bar's HTML / React switch (the
  project's `mode`, saved, and in share links as `&mode=react`; on an
  example it opens that example's other version): the reader
  writes `App.jsx` (or `.tsx`, the JSX / TSX switch), compiled by Sucrase
  (`compileScript(…, { jsx: true })`, the automatic runtime), and the canvas
  runs real React 19.2 from esm.sh through an import map
  (`src/playground/react.ts`: `IMPORT_MAP`, `withMount` mounts the default
  export into `#root` on the last line so error lines don't move). Classes
  come from the same places as in HTML mode (quoted strings up front, the
  canvas reports the rest); the editor's `jsx`/`tsx` modes check and
  complete `className="…"`, `className={'…'}` and `clsx()`/`cn()`
  strings; the React Native tab reads the JSX's class lists
  (`jsxClassMarkup`). The Inspector maps a React element to source only
  through its class list (`classLiteralFor`, see the Design tab above).
- **Playground header and phones (2026-11-26).** The playground opens in
  the same tab, like any page (2026-11-27, the user: "change the redirect
  playground back to navigate"; from 2026-11-26 every `SiteLink` to it
  opened a new tab). The header's back button goes back
  (`router.back()`) when the reader came from a page of this site
  (`previousSitePage()` in `lib/location.ts`), else to the docs' home: the
  playground adds no history entries of its own (re-runs are a new iframe,
  Share and loaded examples `replaceState`), so that's a real step back. The
  header is a toolbar: ← + Kbach's logo (+ "Playground" from a 60rem
  header) back to the docs, the examples gallery button with the example's
  name, the HTML / React switch, the site's Light / System / Dark switch
  (`ThemeSwitch`, as on every other page; 2026-12-06, the user found only
  the preview's sun/moon), Layout, ⋯, Share. The header's container
  width decides what folds into ⋯: the site theme below 48rem (`MoreMenu`
  calls `useTheme()` itself), HTML / React below 40rem (`MoreMenu`'s
  `kind`), the stacked layouts below 30rem. The palette has "Site theme: …"
  commands too. Switching the site's theme switches the preview with it
  (`siteDark` in Playground.tsx, adjusted during render); the preview's own
  sun/moon still switches only the preview, until the site's theme changes
  again. `playground-switch.mjs` checks all of it. Running the page is the
  preview's: its toolbar ends with Run (only while Auto-run is off, with a
  dot when changes wait), the Auto-run switch and Reload (2026-11-27).
  Reload (`reloadPreview`) remounts the iframe with the same document: the
  page as it last ran, fresh, without taking in changes Auto-run is holding
  (the canvas's "ready" handler only pushes edits made while it loaded when
  Auto-run is on). Under 36rem (one row needs ~35rem with Run showing; at
  25rem, the old breakpoint, a tablet-width pane wrapped Auto-run onto a row
  of its own) the run controls stay on the toolbar's first
  row and the canvas controls drop to a row below (`order-*`). Below `PHONE_MAX` (640px of content, in
  `src/playground/panes.ts` with `SIDE_BY_SIDE_MIN`, shared with the
  loading outline `PlaygroundLoading.tsx` so nothing jumps) the playground
  shows one pane at a time, the preview first, switched by `PhoneBar`
  (`PlaygroundParts.tsx`) at the bottom: Code / Preview with the problem
  and console-error counts, and in Code a row of the keys a phone keyboard
  hides (Tab expands Emmet; buttons `preventDefault` on pointerdown so the
  editor keeps focus). No splitter or layouts there; Wrap defaults on.
  A phone draws its keyboard over the page, window height unchanged, so
  `useKeyboardRoom` (`src/lib/`, 2026-12-18) fits the playground into
  `visualViewport` while it's up: the keys sit right above it, Code /
  Preview hide (`typing`), and the editor shows its cursor
  (`showCursor`). Playwright has no keyboard: the test gives the page a
  `visualViewport` of its own.
  `tests/e2e/playground-phone-bar.mjs`, `playground-layout.mjs`,
  `playground-loading.mjs` and `playground-project.mjs` (the same-tab link
  and the logo button) check it.
- **Playground examples (2026-11-26, rebuilt as pairs the same day).**
  Thirteen examples, one folder each in `content/playground/<n>-<name>/`,
  and every one is the same page twice: `index.html` (+ `script.js` or
  `script.ts`) and `App.jsx` (or `App.tsx`), sharing one `kbach.config.js`
  (the HTML version gets it as a plain page's, `window.kbachConfig = …`,
  and its index.html the tags that load it and the CDN script, when
  examples.ts loads it: see "HTML mode is a plain page").
  `index.html`'s `<title>` names the example ("Navbar: links fold into a menu
  below md" → name and hint); the React version's index.html is made from
  the HTML one's `<html>`, `<title>` and `<body>` tags (`reactIndexFor` in
  `react.ts`). `src/playground/examples.ts` has the first and
  `examplesMore.ts` the rest, loaded when needed (`Example.html` /
  `Example.react`, `exampleOf`, `isExampleAsIs`); the header's HTML / React
  switch turns the open example into its other version (a page that isn't
  an example is converted, see "HTML ↔ React" below), the gallery (`components/ExamplesGallery.tsx`) has an
  "Open as" HTML / React switch, and `#example=<id>&mode=react` links the
  React one. Blank page is the gallery's first card (every tag, in the kind
  "Open as" picks) and the first item in ⋯ ("New blank page"); both and the
  editor's Clear all go through `blankPage(kind)` in Playground.tsx, which
  also puts `kbach.config.js` back to the default (`defaultConfigFor(mode)`
  in share.ts: `DEFAULT_CONFIG`, or its `window.kbachConfig` form for HTML;
  a fresh page, not the last example's colors; Undo brings it back).
  Asking first (2026-12-05, the user: "alert text that everything will lose
  if they change to new example or switch to react or html"): another
  example (the gallery), HTML / React (the header, ⋯, the palette) and a
  blank page (⋯, the gallery, the palette) go through `askFirst` in
  Playground.tsx, which shows `ConfirmDialog` (PlaygroundParts.tsx, an
  `alertdialog`, the focus on Cancel, Esc and the backdrop cancel) when
  there's something to lose (`hasEdits`: an edited example, or another
  page the reader changed since it was put in the editor; `loadedKey` in
  Playground.tsx is the files as they were loaded, `null` for code that's
  the reader's from the start: their last code brought back, an Undo).
  Unchanged code switches at once, a fresh blank or converted page too
  (the user: "show only [when the] user edit[s] the blank page first"). Clear all and
  "Reset <example>" don't ask: they say what they do, and Undo is there.
  Leaving asks too (2026-12-06, the user: "when click back button in
  playground while editing it not warning at all"): the ← button and any
  link to another page of the site (a capture-phase click listener, ahead
  of Next.js's Link) show the dialog ("Leave the playground?", `noUndo`:
  no "undo it right after" line), and closing or reloading the tab gets
  the browser's own question (`beforeunload`). Leave saves the code at once
  (`saveNow`), so "Restore my last code" has it next time. Share's reload
  sets `leaving` and doesn't ask: the code is in the link.
  The dialog is a heads-up, not a threat (the user: "keep it as warning,
  now it looks like a threaten"): the docs' Warning callout icon and amber
  with a soft glow, "won't be kept" wording, a line that Undo is there
  right after (true: every case that asks gets the status bar's Undo),
  "Keep editing" and a plain ink button, no red; the buttons stack
  full-width on a phone.
  No keyboard shortcut shows on a phone or tablet (2026-12-19, "hide all
  keyboard shortcut on mobile"): there's no Ctrl to press. Hide a `<kbd>` or
  a button about keys with `pointer-coarse:hidden`; where a text or title
  names a key, word it without one when `useTouch()` (`src/lib/browser.ts`)
  is true. It goes by the pointer, not the width: a narrow window on a
  computer keeps them. A key that was the only way to do something needs a
  button there (the search box's Close, Undo after pasting a whole page).
  The command palette and the rename box keep theirs: only a key opens them.
  `touch-no-shortcuts.mjs` looks for leftovers.
  Select all + Backspace (or Delete, or Cut) in index.html leaves the page
  Clear all makes (2026-12-05, "make the ctrl + a and backspace like clear
  all button keep the script"): the editor's `onClearDocument` (the
  `clearedDocument` facet the skeleton lock reads) gets `clearedIndex` from
  Playground.tsx, so Kbach's CDN setup and the script tag stay (React's
  index.html keeps its `#root`). Before, it emptied `<head>` and `<body>`.
  Select all + typing (or pasting a snippet) starts from the same page,
  the text on the body's first line above the script tag ("when ctrl + a
  and type anything … keep script for the standard kbach setup and stay
  out of the error"): before, the head was emptied and the editor marked
  "no CDN script".
  It changes only index.html: script.js and kbach.config.js stay. Undo and
  Redo skip the skeleton lock (they go back to a document the editor had).
  A whole page pasted into index.html (`<html>` and `<body>` in the pasted
  text; 2026-12-05, "smart replace when … paste the code have
  html>head>body") takes the file's place: `pasteDocument` in
  Playground.tsx (`ensureDocument`, then Kbach's CDN setup and the script
  tag if the page had them) through the editor's `onPasteDocument`, a
  paste handler that runs before CodeMirror's and bypasses the skeleton
  lock (`fromOutside`), as one step Ctrl+Z undoes. Before, the lock put the
  page inside `<body>`. A snippet pastes as usual.
  kbach.config.js keeps its frame the same way (2026-12-19, "make kbach
  config js like html tag in playground delete, replace, etc"): the line
  that opens the config (`window.kbachConfig = {`, React's
  `module.exports = {`) and its `};` stay, dimmed; comments around them are
  the reader's. The rules are plain functions in
  `src/playground/configFile.ts` (no imports, so Node's tests read it):
  `configEdit` says what an edit may do, `configWith` what select all +
  Backspace or typing leaves (a working config: the @type line, darkMode
  unless the new text has its own, the text inside), `pastedConfig` turns a
  pasted whole config into this kind of page's form; it replaces the file,
  with Undo in the status bar. `src/playground/configLock.ts` puts them on
  the editor (`configKind`), and holds what both locks share
  (`fromOutside`, `isOwnEdit`, `dimmed`). The frame ends at the file's LAST
  `}`, not the matching one, so an extra `}` typed inside can be deleted.
  `tests/config-file.mjs` and `tests/e2e/playground-config-file.mjs` check it.
  `tests/e2e/playground-switch.mjs` checks index.html's side. The
  gallery's grid sits in a scrolling wrapper so `sm:auto-rows-fr` gives every
  row the tallest card's height (on the scrolling element itself, fr rows
  shared out the dialog's height and one row of results stretched). Each config defines the same mode-following names (surface,
  card, well, line, ink, muted, brand, accent) with its own brand color and
  keyframes, so the pages have no `dark:` twins for them; keep that. They're
  Kbach classes only, and every animation is a class from the config
  (`motion-safe:animate-…`), never a `<style>` block. Things learned
  building them: Kbach writes `translate-*`/`scale-*`/`rotate-*` as
  `transform`, so a keyframe that moves `transform` overrides a centering
  `-translate-x-1/2` while it plays (center with a flex row instead), and
  `both` fill holds the last frame over `hover:` transforms (use
  `backwards`); Kbach's reset doesn't zero `figure`/`blockquote` margins
  (add `m-0`); a CSS animation replays whenever its element comes back from
  `display: none`, so React tabs can keep every panel mounted. Format with
  the folder's `.prettierrc.json` (the playground's Format button uses the
  same options). The gallery's pictures are `public/playground/<id>.jpg` and
  `<id>-dark.jpg` (the HTML version), made by
  `node scripts/example-thumbnails.mjs` after `npm run build`: re-run it
  when an example changes. `tests/e2e/playground-examples-menu.mjs` opens
  every example in both versions (no problems, no console errors, the same
  heading and background) and checks the switches;
  `tests/e2e/playground-examples-work.mjs` uses each one's controls in both
  versions, at a desktop width and (navbar, dashboard, chat) a phone's.
- **The editor as VS Code (2026-11-27).** TypeScript's own language service
  runs in a worker (`src/playground/ts/ts.worker.ts`, `@typescript/vfs`),
  over the reader's files (each code editor's `tsPath`: `/App.jsx`,
  `/script.ts`, `/kbach.config.js`; `PATHS` in `ts/options.ts`, a Vite +
  React tsconfig, strict) and the lib and type files in `public/ts/files.json`
  (`scripts/ts-files.mjs`, run before `next build`/`next dev`, not committed:
  every TypeScript lib file, `@types/react`, `@types/react-dom`, `csstype`,
  `@kbach/react`'s .d.ts, from the installed packages; kept plain JS for
  Node 20). `ts/codemirror.ts` gives completion (with auto-imports: picking
  `useTheme` adds it to the import line; `allowIncompleteCompletions: false`,
  or a worker never got the auto-imports), hover with types and docs,
  problems in .ts/.tsx (JS isn't type-checked, as in VS Code), signature
  help on `(`/`,`, F12 / Ctrl+click go to definition, F2 rename (in the
  file). Class strings stay Kbach's (`inClassText`). Completion asks
  again when an answer comes back for text that's changed (`requeryPlugin`:
  CodeMirror asks once and waits, and the first auto-import lookup is
  slow). `kbach.config.js` completes from `KbachConfig` through its
  `@type` comment. The command palette (`components/CommandPalette.tsx`:
  Ctrl+Shift+P / F1, Ctrl+P for files, `>` switches) lists every playground
  action; Alt+Z wraps, Ctrl+G goes to a line (CodeMirror's Mod-g was find
  next), Alt+click adds a cursor. An arbitrary hex color's swatch
  (`bg-[#ff6600]`) opens the native color picker (one shared input on the
  page, so redrawn swatches don't close it) and writes the color back.
  Its checks and swatches run again without typing when `kbach.config.js`
  changes or the engine loads late (the `classesChanged` effect in
  KbachEditor.tsx; CodeMirror's `forceLinting` can't start a check, only
  hurry one). What counts as a class list's text, a quote inside
  `content-['x']` included, is `classListText` in `groups.ts`, shared by
  the checks, Format and groups (`playground-editor-refresh.mjs`,
  2026-12-18).
  The editor draws its own scrollbars (`scrollbars` in KbachEditor.tsx,
  always there, the vertical one an overview ruler of warnings, errors,
  the inspector's pick and the cursor). A click on the track jumps there,
  as VS Code does: the thumb's middle on the point clicked, and holding the
  button drags on from there (`jump`, 2026-12-05, the user: "the code view
  scroll like vscode, click go at the position clicked"; it used to page
  one screen). `playground-scrollbars-tooltips.mjs` checks it.
  `tests/e2e/playground-typescript.mjs`, `playground-vscode.mjs`.
- **HTML mode is a plain page, Kbach from its CDN (2026-11-27).** The user:
  "the html version is not correct it can't use kbach config directly and
  need cdn", then "move the config out but import it as script". A plain
  HTML page has no build step and no package imports, so in HTML mode:
  `kbach.config.js` is a plain page's script, `window.kbachConfig = { … };`
  (its `@type` JSDoc line kept, so the editor types it), and `index.html`
  loads it, then the CDN script, at the end of `<head>`:
  `<script src="kbach.config.js">` + `<script src="https://cdn.jsdelivr.net/npm/@kbach/browser">`,
  and its own script with `<script type="module" src="script.js">` (or
  `script.ts`, loaded as it is, the way Vite serves one) before `</body>`
  (the user: "missing the script that make active the JS/TS").
  React mode's `kbach.config.js` is the build plugin's, `module.exports =`;
  the same object, so the switch converts (`configAsScript` /
  `scriptAsConfig` in `src/playground/cdn.ts`; `defaultConfigFor(mode)` in
  share.ts; unit test `tests/cdn.mjs`). The user chose to have the preview
  run the CDN script for real (not the playground's engine imitating it):
  the canvas loads it from jsDelivr, so the HTML preview needs the network,
  as React mode's esm.sh does. What that takes:
  - The preview is an srcdoc with no folder to load `kbach.config.js` from,
    so the canvas gets the file's text in place of its tag
    (`withConfigInline`, where the tag was: a config loaded after the
    script is read too late there too). "Open in a new tab" (one file) gets
    the same; a Download keeps the files apart (see "Share and Download").
    Any change to the file reloads the canvas (`configChanged`: the page
    runs it). `parseConfig` reads both kinds (its START regex takes
    `window.kbachConfig =`) for the playground's own features (kbach.css,
    checks, completions, the native tab).
  - The canvas keeps no Kbach CSS in HTML mode (`canvasSheet` in
    Playground.tsx): only `canvasBase()`, the preview's page basics. The CDN
    script styles the page, including classes a script adds later. For the
    first moments only, `<style id="kb-first">` holds the playground's own
    kbach.css for the page (2026-12-18); canvas-runtime.js removes it once
    `Kbach.ready` settles, so a script or engine that can't load still
    leaves the page unstyled. A page whose setup is wrong (`cdnProblems`)
    never gets it.
    `canvasBase`'s colors are in `:where()` so any class on the body wins:
    `html.dark body` (0,1,2) beat the CDN's `.bg-surface` (0,1,0), its one
    class for a mode-aware color (a CSS variable), and a dark surface showed
    the playground's gray.
  - **`@kbach/browser` crashes in a sandboxed frame:** Kbach's dark-mode
    store (`packages/react/src/darkModeStore.ts`, `storage()`) reads
    `window.localStorage` outside its try, and with no `allow-same-origin`
    that read THROWS, so the script stopped before styling anything. The
    canvas's first `<head>` script, `src/playground/canvas-storage.js`
    (before the page's own scripts; it was inside the runtime, which runs
    after them), puts an in-memory storage in place and seeds
    `kbach-theme` with the preview's mode. "Open in a new tab" (a sandboxed
    frame too) gets it (`exportDocument({ sandboxed })`); a download
    doesn't. The engine bug itself is reported to the user, not fixed here
    (it needs a package release).
  - Dark mode: the runtime's `dark` message also calls
    `window.Kbach.setMode()` and saves `kbach-theme`, only when the moon
    button really changed (`previewDark`): the page also gets the button's
    state when it's ready, which undid a `Kbach.setMode('dark')` the page's
    own script had made. The CDN's rules for `darkMode: 'media'` arrive
    later (`insertRule`, which no mutation shows, and the color variables as
    a `<style>`'s text), so the runtime wraps
    `CSSStyleSheet.prototype.insertRule` and watches `<head>` to re-run
    `applyScheme`. A re-run's scroll spot is set again on load and on
    `Kbach.ready` (the CDN styles the page after it opens), and the scroll
    the browser clamped to a shorter page isn't reported meanwhile.
  - The page's script runs where its tag is: the canvas and "Open in a new tab" put
    `SCRIPT_MARK` in place of the tag (`withScriptMark`) and the compiled
    module there (`canvasDocument` measures the error-line offset at that
    spot); with no tag it doesn't run (`script: null`), as on a real page.
    The JS / TS switch renames the tag (`renameScriptTag`). TS → JS also
    takes the types out (`switchLang` in Playground.tsx: `stripTypes` in
    script.ts, Sucrase with `jsxRuntime: 'preserve'`, then Prettier), with
    an Undo; before 2026-12-05 the types stayed, so the script stopped at
    the first one and a React page went blank. JS → TS changes no code. The examples
    with a script, blank pages and React → HTML get it (`withScriptTag`),
    HTML → React drops it. "Has a script" (reload instead of morph) is now
    the script file with code and its tag, or an inline `<script>` with
    code: the CDN and config tags alone used to make every HTML edit a
    full reload.
  - The editor flags, on their lines: no CDN script, no `kbach.config.js`
    (or own `window.kbachConfig` script), the config loaded after the CDN
    script, or a script with code that no tag loads (`cdnProblems`,
    `scriptProblems`, the HTML tab; long messages wrap with wrap on:
    `.cm-lineWrapping .cm-kb-errmsg`), and an import from `@kbach/…` in an
    HTML page's script (`packageImports`, the Script tab). The TypeScript
    service gets `window.Kbach` / `window.kbachConfig` types
    (`src/playground/ts/browserTypes.ts`, `@kbach/browser` ships none) only
    while an HTML page is open.
  - Older HTML code (share links, saved code) had the build plugin's config
    and no CDN script: upgraded on load (`upgradeHtmlPage`, after
    `ensureDocument`, since an old link may be only a body's markup).
  - Tests that type a page in use `cdnPage(body)` (tests/e2e/example-link.js):
    a snippet alone has no Kbach, as a real page without the script.
  - The HTML examples use `window.Kbach`, not `@kbach/react`: todo, chat
    and Colors define a one-line `cn()` (the editor treats `cn(…)`'s strings
    as classes, like `clsx(…)`); Theme saves and reads the mode through
    `Kbach.setMode` and `kbach-theme`, and its value cells show
    `window.kbachConfig`'s own values with a swatch that is a Kbach class
    (`bg-rose-6`, `bg-[#ffffff]`); Colors lists the 26 families and reads
    each hex from the styled swatch after `Kbach.ready`.
- **Share and Download (2026-11-27).** The user: "when click share make
  new link and redirect and the download make download as zip that keep
  css/script/html in difference place".
  - Share (`share` in Playground.tsx) copies the link, then goes to it:
    `history.pushState` + `location.reload()`, so the page opens from the
    link (as anyone who gets it sees it) and Back returns to the page
    before. A `sessionStorage` flag (`SHARED_KEY`) makes the reopened page
    say "Link copied" (`sharedNotice`, the notice's initial state). Unchanged
    code (the address is already its link) is copied again, no reload.
    Tests click it with `Promise.all([p.waitForEvent('load'), …])`.
  - Download (`download`, `src/playground/projectZip.ts`, `fflate`'s
    `zipSync`) is `<name>.zip` with one folder (the example's name, else
    `kbach-playground`). An HTML page: `index.html` (plus links to
    `kbach.css` and `style.css`), `kbach.config.js`, `kbach.css` (the
    kbach.css tab's text, `css.file`: the generated CSS, so the page is
    styled from the first paint; the CDN script still styles what a script
    adds and runs dark mode; the zip first had only style.css, and the user
    said "it not get the generated css correctly"),
    `script.js` (TypeScript: `script.ts` and the `script.js` it compiles to,
    which index.html is pointed at), `style.css` (canvasBase: the preview's
    page basics) and a README (serve it: module scripts don't load from
    `file://`). A React page: a Vite project as Installation sets one up
    (`package.json` with `@kbach/react` `^KBACH_VERSION`, React ^19.2,
    Vite ^8.4, `@vitejs/plugin-react` ^6.3; `vite.config`, `index.html`
    loading `/src/main`, `src/App`, `src/kbach.css` from the kbach.css tab,
    `kbach.config.js`, `.gitignore`, README). Site addresses
    (`src="/kbach-logo-64.png"`) are made full (`withFullUrls`). "Open in
    a new tab" stays one file (`exportFile`). `playground-examples.mjs` and
    `playground-usability.mjs` unzip it and check each file.
- **`import … from '@kbach/react'` in the playground (2026-11-27), React
  mode only (an HTML page has none, see above).** When App.jsx imports it
  (`usesKbach`), the canvas's
  import map (`importMap(kbach)` in react.ts) points `@kbach/react` at a
  data: URL module (`kbachModuleUrl` in `src/playground/kbachModule.ts`):
  the installed package's own `dist/index.js` (imported `?raw`, so its
  version is the docs' `@kbach/react`), wrapped as ESM with React from the
  import map and `@kbach/core-engine` stubbed (`__esModule: true`, or the
  bundle's interop takes the object as `default`); `disableRuntimeCSS()` (the
  playground makes the CSS, as the build plugin does), the playground's
  kbach.config.js through `applyKbachConfig`, `initKbach()` called. So
  `clsx`, `kb`, `useTheme`, `useColors`, `ThemeProvider` and the dark-mode
  helpers are the real ones. A data: URL because the sandboxed canvas has no
  origin (a module from this site would need CORS); the downloaded file gets
  it too. `canvas-storage.js` gives a page an in-memory `localStorage` /
  `sessionStorage` when the sandbox blocks the real ones (the dark-mode
  store uses it). The wrapper seeds the store with the preview's mode (the
  moon button) before it loads, and the runtime's `dark` message fires a
  `kbach-preview-dark` event the wrapper turns into `setGlobalThemeMode`:
  left alone, the store applied the system's mode as it loaded and the moon
  button stopped working on any page that imports it. The examples use it
  where it replaces code of their own: `clsx` in every React example;
  Theme's mode switch is `useTheme()` and its values `getTheme().colors`;
  Colors' families and hex values come from the palette (`getTheme()`,
  `useColors()`), sorted grays first, then by hue.
  `tests/e2e/playground-kbach-import.mjs`.
- **HTML ↔ React on your own page (2026-11-27).** On a page that isn't an
  example, the HTML / React switch converts (`src/playground/convert.ts`):
  HTML → React writes App.jsx from index.html's body (parsed inert with
  DOMParser; `class` → `className`, `for` → `htmlFor`, `style` → an object,
  kebab-case SVG attributes → camelCase, `value`/`checked` on form fields →
  `defaultValue`/`defaultChecked`). The script (the file and inline ones)
  is parsed with Prettier's Babel or TypeScript parser and sorted
  (`planScript`): `addEventListener` on an element found by id
  (`getElementById`, `querySelector('#id')`, or a top-level name holding
  one) becomes that element's prop (`onClick`, `onInput`, …), and so does an
  inline `onclick="…"` (`this` → `event.currentTarget`); functions and plain
  values (literals, lists, objects, functions) move to the top of the file;
  other top-level names become a `let` up there, assigned in the
  `useEffect` in the script's order along with everything else; imports go
  first. A script it can't parse goes in the `useEffect` whole. React →
  HTML asks the canvas for what React drew (`snapshot` message,
  `renderedMarkup` in Playground.tsx; the runtime answers with `#root`'s
  HTML) and makes it index.html's body, with `REACT_NOTE` in script.js
  saying the logic stayed in App.jsx (a comment-only script counts as no
  script, `hasCode`, so the HTML still morphs); nothing drawn → a new page. Both
  run through Prettier (`format.ts`). A new blank page (gallery card, ⋯) is
  `STARTER_DOCUMENT` in `document.ts` ("Write something here" selected to
  type over). It's a plain page (2026-12-06, the user: "change the blank to
  simple page"; it was a centered gradient heading): a `<main>` with a
  `text-3xl` heading and one line, in default-palette classes; its React version is made by the same converter, so there's
  one source. Clear all still leaves an empty page.
  `playground-examples-menu.mjs` round-trips a page with a label, an input,
  a style attribute and a script through both.
- **Which strings are classes (the editor's checks).** In a script or
  App.jsx: `class`/`className` values, `classList` calls' class arguments
  only (`toggle`'s first; `add`/`remove` while they're plain strings), and
  `cn()`/`clsx()` strings except values: a compared (`x === 'a'`) or joined
  (`'bg-' + name`) string isn't a class list (`src/playground/classStrings.ts`,
  `tests/class-strings.mjs`). `group`, `peer` and `dark` are markers, never
  "unknown" (`MARKER` in `engine.ts`).
- **The reset's tags.** kbach.css's reset keeps only the rules of tags in
  use: index.html's, plus the tags the script writes (`tagsInCode` in
  `canvas.ts`: JSX elements and markup in strings). Without the script's, a
  React page (index.html is just `<div id="root">`) had blue underlined
  links and grey buttons; `playground-examples-menu.mjs` now checks every
  example's two versions for the same height and no unstyled links or
  buttons.

## Build and deploy

`npm run build` writes `out/`: `index.html` (the home page, `/`),
`<slug>.html` for every docs page and `playground.html` (each with its own
title, description and share tags), `404.html` (`noindex`), `robots.txt`,
`sitemap.xml`, `search.json`, `llms.txt` and `llms-full.txt`. A static host
serves `/installation` from `installation.html` (most do; `npm run start`
does the same). The `<slug>/` folders beside them only hold Next.js's
prefetch files, and `playground/` also the gallery's thumbnails
(`public/playground/`): with no `index.html` in them, a request for
`/playground` still gets `playground.html`.

Set the site's address when building for production:

```sh
KBACH_DOCS_URL=https://docs.example.com npm run build
```

With it, every page also gets `canonical`, `og:url` and the share picture
(`og:image`, which needs a full address), and `sitemap.xml` lists every
page: `/` first, the docs in sidebar order, `/playground` last, each but
the home page with `<lastmod>` (the date of its "Last updated" line, from
git), moved pages' old addresses left out (reworked 2026-11-27,
`src/app/sitemap.xml/route.ts`). `robots.txt` names the sitemap.
Without it those are left out (the sitemap is empty). `page-meta.mjs`
checks both kinds of build: run it on a production build too after
changing any of this.

**Live site: https://kbach.vercel.app** (since 2026-11-25), the Vercel
project `kbach` in the `cyclone-studio` team, connected to this
repository: every push to `main` builds and publishes it, other branches
get a preview. The build follows `vercel.json` (`npm ci`, `npm run build`,
the files in `out/`, no framework preset) and its rewrite, which serves
`/installation` from `installation.html` without redirecting any
`.html` address (Google's verification file must load as it is; that's why
it's not `cleanUrls`). The project's environment sets
`KBACH_DOCS_URL=https://kbach.vercel.app` and `VERCEL_DEEP_CLONE=true` (the
whole git history, for each page's "Last updated" date; a shallow clone
would date old pages today). Previews sit behind the team's Vercel login;
production is public.

To publish without a push, build here and upload `out/`:

```sh
KBACH_DOCS_URL=https://kbach.vercel.app npm run build
node scripts/deploy-vercel.mjs --prod     # leave out --prod for a preview
```

The script refuses an `out/` built without `KBACH_DOCS_URL`, and copies
`out/` to a temp folder outside the repo first (run inside the repo, the CLI
uploads and builds the whole repo). The
package `homepage` fields and the AI rules' last line point to this site.

**Search engines.** With `KBACH_DOCS_URL` set, pages also carry schema.org
JSON-LD (`src/lib/structuredData.tsx`, added 2026-11-25): `/` describes
the site (`WebSite` named "Kbach", with "Kbach Docs" and
"Kbach CSS" as other names, the `Organization` and its logo, and
`SoftwareSourceCode`); each docs page has a `BreadcrumbList` (Kbach Docs ›
section › page; a section links to its first page) and a
`TechArticle` with its date. Moved pages and the playground have none.
`tests/e2e/page-meta.mjs` checks both kinds of build. Search Console and
Bing Webmaster Tools verification is a file in `public/` (Google's
`google<id>.html`, Bing's `BingSiteAuth.xml`), served at the site's root;
then submit `https://kbach.vercel.app/sitemap.xml` in each.
IndexNow (2026-12-02, Bing still showed the removed `/en/` pages and
Vercel's icon): `npm run indexnow` (`scripts/indexnow.mjs`) sends every
address in the live sitemap to Bing, Yandex, Seznam and Naver, so they
re-read the pages now. Run it after a deploy is live. Its key is the
file `public/809d8f1108c2adbb629484a408591210.txt` (the key as its only
content); keep that file, or IndexNow refuses the key. Google doesn't
take IndexNow: use Search Console's "Request indexing".

The icon: every page's HTML declares `<link id="kb-icon" rel="icon"
sizes="192x192" href="/kbach-icon-light-192.png">` (RootDocument.tsx), a size
Google takes (a multiple of 48), and `IconFollowsBrowser.tsx` switches it to
the dark tile (`/kbach-icon-192.png`) for a dark browser once React has
started. Until 2026-12-01 the only `<link rel="icon">` was inside `<noscript>`,
plus one the before-paint script added. Google reads the HTML without running
scripts, so it had no icon for the site, and with `/favicon.ico` a 404 too its
results showed vercel.app's name and Vercel's triangle. Two traps on the way:
switching the link's href before React starts made React add a second, light
`<link>` (it no longer recognised the changed one), and opting the link out
with `itemProp` made React rebuild the page and drop dark mode. Hence the swap
after React starts. `public/favicon.ico` (16, 32, 48 and 64px) is there for
whatever asks `/favicon.ico` directly. Google takes a site's icon and name from
its home page, on its own schedule: after a deploy, "Request indexing" for `/`
in Search Console. `page-meta.mjs` checks the HTML declares the icon (outside
`<noscript>`, a multiple of 48px, the file built) and the ICO's sizes;
`home.mjs` checks one icon link that follows the browser.

`llms.txt` and `llms-full.txt` are for AI assistants (llmstxt.org). The
rules in `llms.txt` are the first ` ```text ` block of
`content/ai-assistants.md`. Their one source is `AI_RULES` in the Kbach
repo's `packages/cli/src/aiRules.ts` (the CLI's `ai` command writes the
same rules into a project's AGENTS.md), and every package ships them in its
`llms.txt`. `tests/e2e/ai-rules.mjs` fails when the page's copy
differs from the installed `@kbach/react`'s `llms.txt`: after a release that
changes them, raise the version and copy them in. Added 2026-11-17 after the user gave Gemini a Kbach task
and it wrote Tailwind shades (`text-amber-700`) and put `window.kbachConfig`
after the CDN script; `content/common-mistakes.md` covers those mistakes.

The share picture is `public/og.png` (1200×630), made by
`node scripts/og-image.mjs` from the logo and the headline. Re-run it
after changing either.

## Tests

- `npm test`: syntax highlighting.
- `npm run lint`: TypeScript.
- `npm run test:e2e`: builds the site, serves `out/` on port 5176
  (`scripts/serve.mjs`) and runs every suite in `tests/e2e/`
  (`npm run test:e2e -- footer` runs only the suites whose name contains
  `footer`; `node tests/e2e/run.mjs` runs them on the existing build). Run
  from a shell at `C:\` on Windows if npm misbehaves with a lowercase `c:`
  working directory.
- No-browser suites, quick to run on their own with `node`:
  - `tests/e2e/api-reference.mjs`: every export and subpath export of
    `@kbach/react` and `@kbach/react-native` is named on its API page.
    Fails when a package gains an export without docs.
  - `tests/e2e/ai-rules.mjs`: the AI rules on "Using AI assistants" match
    the installed `@kbach/react`'s `llms.txt`.
- `tests/e2e/page-meta.mjs` also checks the site is English only: no
  language switch or Khmer text, no `km/` in the build, an old `/km/…`
  address landing on the English page, and the `vercel.json` redirect.

## How the pages are written

The user's standard (2026-11-17): "100% legit about Kbach, easy to
understand." (It said "in both languages" until Khmer was removed on
2026-11-27.)

- **Every claim is checked** against the code, the package AGENTS.md
  files, or the engine itself (run the class through `generate_css` /
  `resolve_style_json` from `@kbach/core-engine/node`, installed here). Sizes,
  versions and file names in the text are measured, not remembered.
- **Kbach on its own terms.** Explain every idea from zero, for someone
  who never used Tailwind CSS. Tailwind is named only on
  `coming-from-tailwind`, in one section of the introduction, in the FAQ,
  and in the trademark notice.
- **Say plainly what a platform can't do.** A page about a feature says
  when it doesn't work on React Native or in plain HTML.
- **Plain words:** short sentences, an example before the explanation,
  and a technical term explained the first time it appears. Avoid
  jargon such as "main axis" or "stacking context" when a plain phrase
  works.
- **A class name never breaks across lines** (2026-11-27): on a phone,
  `bg-` / `blue-6` reads as two classes. Inline code of 24 characters or
  fewer with no space is `whitespace-nowrap` (`renderInline` in
  `src/markdown/render.tsx`; longer code still wraps anywhere, so nothing
  scrolls sideways); a page's description keeps its hyphenated words whole
  (`wholeWords` in `DocPageView.tsx`); the home page's sentences put the
  class names and commands they mention in code (`withCode` and
  `CODE_IN_TEXT` in `Landing.tsx`: add a new one there), and its class pill
  wraps between classes only. `tests/e2e/whole-class-names.mjs` checks it,
  with the home docs list's 32px phone rows and the playground toolbar's
  36rem breakpoint.

## When the packages change

A new export, option, variant or changed default belongs on the matching
page, in the same change. The API suite catches missing
exports; nothing catches a changed behavior, so check the page by hand.

**1.1.1 (stable 2026-12-01).** Variant groups, `compose`, the no-flash
dark-mode script and the rest shipped on the `beta` npm tag first (from
2026-11-29), and the pages said "(1.1.1 beta)" and showed `@beta` installs
until then. With 1.1.1 on `latest` those notes became "New in 1.1.1" (the
callouts on `variants#variant-groups` and `compose`, with how to update an
older project) and "(1.1.1)" / "(1.1.1 and later)" on the shorter mentions;
CDN addresses are unversioned again. `package.json` here is on ^1.1.1. The
release rule from then on (the Kbach repo's CLAUDE.md): every addition or
fix is a beta, the docs stay unpushed, and only a release the user asks for
moves `latest` (1.1.2, 1.1.3 …) and deploys the docs. A beta feature's page
says so again the same way meanwhile. The playground runs groups and compose
in both modes (`src/playground/groups.ts`; an HTML page's CDN script is
`latest`, so 1.1.1 does them itself too).
