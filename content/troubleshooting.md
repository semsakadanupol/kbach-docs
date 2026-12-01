---
title: Troubleshooting
description: The problems people really run into, what causes each one, and how to fix it.
---

## A class does nothing

Work through these in order:

1. **Is the shade between 1 and 12?** `bg-blue-500` matches nothing. Shades run from 1 to 12: `bg-blue-6`. The terminal warning names the right class for you.
2. **Is it a web-only class on React Native?** Some classes do nothing on a phone, such as `grid` and `blur-sm`. They're marked **Web only** in the reference; see [React Native](/react-native#what-doesnt-work).
3. **Is it spelled right?** Look for an "Unknown class" warning in the terminal running your dev server, or install the [VS Code extension](/editor-setup), which underlines it.
4. **Can the plugin see it?** The class must be written out whole in a file inside `src`, `app`, `pages` or `components`. `'bg-' + color` can't be found. See [Dynamic classes](/dynamic-classes).
5. **Is the file outside the scanned folders?** Add the folder with the [`include` option](/plugin-options).
6. **Is `kbach.css` imported?** It needs one `import './kbach.css'` in your entry file. `npx @kbach/cli doctor` checks this.

## A class works, but another one wins {#another-class-wins}

When two classes on one element set the same thing, only one can win, and it isn't decided by the order you write them in:

- **Two plain classes**, like `p-4 p-6` or `text-sm text-lg`: keep only the one you want. The [VS Code extension](/editor-setup) flags these.
- **A class with a variant beats one without**: `bg-blue-6 hover:bg-blue-7` works as you'd expect.
- **Between two variants, the stronger one wins**, even while the other is true too. The one people meet most: `motion-safe:hover:scale-110` beats `active:scale-90`, because `motion-safe:` is stronger than `active:`. While you press a button, you're also hovering it, so the hover scale wins and the press seems to do nothing. Give both the same start: `motion-safe:(hover:scale-110 active:scale-90)`.

[When two classes set the same thing](/variants#which-class-wins) has the full order.

## Headings, links and lists look plain

That's Kbach's reset at work: it removes the browser's own styles so every browser starts the same. A `<h1>` is the size of body text, links have no color or underline, and lists have no bullets, until you add classes: `text-3xl font-bold`, `text-blue-7 underline`, `list-disc pl-5`. The reset doesn't pick a font either, so put `font-sans` on `<body>`. See [What's in kbach.css](/web#whats-in-kbach-css).

## Variant groups like hover:(…) do nothing

Groups are new in the 1.1.1 beta: install it with `npm i @kbach/react@beta` (or `@kbach/react-native@beta`, or the `@kbach/browser@beta` script). On Next.js, also wrap your config with [`withKbach`](/installation?tab=nextjs#next-groups). On 1.1.0, write each class out: `hover:bg-blue-7 hover:shadow-lg`.

## The build fails after editing kbach.config.js

Most often a key with a hyphen that isn't quoted. `surface-dim: '#121318'` is a syntax error; write `'surface-dim': '#121318'`. The error message points at the line.

## A mode-aware color has no style

If `bg-surface`, or a `{ light, dark }` color from your config, draws nothing on the web, you're on `@kbach/react` 1.0.0-beta.28 or earlier. Upgrade.

## dark: classes don't follow my toggle

The default strategy, `'media'`, only follows the system setting. Set `darkMode: 'class'` or `'attribute'` in `kbach.config.js`. See [Dark mode](/dark-mode).

## The page flashes light before turning dark

With Vite this is handled for you: the plugin adds a small script to `index.html` that applies the saved theme before the first paint. Check that you haven't passed `themeScript: false`. With server rendering (Next.js, React Router), add `<KbachThemeScript />` to the `<head>` of your root layout. See [Avoid a flash on load](/dark-mode#avoid-a-flash-on-load).

## kb() returns nothing, or throws

The engine isn't loaded yet. `await initKbach()` once before the first `kb()` call. If you know every possible class ahead of time, a [`safelist`](/plugin-options#safelist) avoids the runtime engine entirely.

## Borders are four times too thick

`border-2` drawing 8px is a bug in releases built on `@kbach/core-engine` 1.0.0-beta.2 to beta.15. Upgrade `@kbach/react`, `@kbach/react-native` or `@kbach/browser`.

## transition-colors doesn't animate

Same releases as above: there was no default duration. Upgrade, or add a `duration-*` class.

## Things look different after upgrading

`@kbach/core-engine` 1.0.0-beta.16 moved every value to Tailwind CSS v4.3: `rounded-sm` is larger, `shadow-sm` stronger, bare `ring` thinner and in the text color, and text sizes have tighter default line heights. [Coming from Tailwind CSS](/coming-from-tailwind#values-follow-tailwind-css-v43) lists them, with the class that gives the old look.

## React Native: className does nothing

The Babel plugin is missing, or Metro is serving a cached build. Add `'@kbach/react-native/babel-plugin'` to `babel.config.js`, then restart with `npx expo start --clear` or `npx react-native start --reset-cache`. This applies to Expo Go too.

## React Native: disabled: doesn't apply to a child

Variants that come from props only read the element's own props. Pass the prop to the element that has the class: `<Text disabled className="disabled:text-gray-5">`.

## React Native: the dark toggle does nothing in a monorepo

Metro may have loaded two copies of `react` or `react-native`. `npx @kbach/cli doctor` checks for this. Point both at your app's own `node_modules` with `resolver.resolveRequest` in `metro.config.js`.

## CDN: nothing is styled

Check the network tab for the `.wasm` request. On `1.0.0-beta.0` the short URL had a broken lookup; use a later version. When self-hosting, keep the `.wasm` next to `kbach.js` or set `data-wasm`. See [Plain HTML](/plain-html#host-the-files-yourself).

## CDN: the page shows without styles for a moment

Expected on the first visit: the page is styled once the engine has loaded. For a site where that matters, use React with the [build plugin](/web), which makes the CSS ahead of time. See [Plain HTML](/plain-html#things-to-know).
