---
title: Troubleshooting
description: Find what you see, and do what's under it.
---

## A class does nothing {#a-class-does-nothing}

Go down this list, and stop when it works:

1. **Does the class exist?** Look in the terminal for "Unknown class". Shades go from 1 to 12, so `bg-blue-500` doesn't.
2. **Is the whole name in your code?** [`'bg-' + color` can't be found](/dynamic-classes).
3. **Is the file in `src`, `app`, `pages` or `components`?** If not, [add its folder](/plugin-options#include).
4. **Is `kbach.css` imported?** `npx @kbach/cli doctor` checks that.
5. **Is it a phone app?** [Some classes are web only](/react-native#what-doesnt-work).
6. **Does another class win?** Read on.

## Another class wins {#another-class-wins}

- **Two that change the same thing,** like `p-4 p-6`: keep one. Their order doesn't decide.
- **Two with a variant:** [one is stronger](/variants#which-class-wins). The usual surprise is that `motion-safe:hover:scale-110` wins over `active:scale-90`. Give both the same start: `motion-safe:(hover:scale-110 active:scale-90)`.

## Headings, links and lists look plain {#headings-links-and-lists-look-plain}

That's on purpose. Kbach [takes the browser's style off](/web#whats-in-kbach-css), so you decide: `text-3xl font-bold`, `underline`, `list-disc pl-5`.

## hover:(…) does nothing {#variant-groups-like-hover-do-nothing}

Next.js needs [`withKbach()`](/installation?tab=nextjs#next-groups) for groups.

## The build stops after a change to kbach.config.js {#the-build-fails-after-editing-kbach-config-js}

A name with a dash needs quotes: `'brand-dark': '#c2410c'`.

## My dark mode button does nothing {#dark-classes-dont-follow-my-toggle}

Set [`darkMode: 'class'`](/dark-mode#add-a-toggle).

## The page is white for a moment, then dark {#the-page-flashes-light-before-turning-dark}

With Next.js or React Router, add [`<KbachThemeScript />`](/dark-mode#server-rendering). With Vite this is done for you, unless you have `themeScript: false`.

## kb() gives an error, or no style {#kb-returns-nothing-or-throws}

The engine isn't there yet. Call `await initKbach()` once, before the first `kb()`.

## Phone: nothing has a style {#react-native-classname-does-nothing}

The Babel plugin is missing, or Metro remembers the old build. [Add it](/installation?tab=react-native#rn-babel), then run `npx expo start --clear`.

## Phone: disabled: does nothing on the text {#react-native-disabled-doesnt-apply-to-a-child}

It looks at the element's own props. Give the `Text` the prop too: `<Text disabled className="disabled:text-gray-5">`.

## Phone: the dark mode button does nothing, in a monorepo {#react-native-the-dark-toggle-does-nothing-in-a-monorepo}

There may be two copies of `react` or `react-native`. `npx @kbach/cli doctor` tells you. Then point both at your app's own `node_modules`, with `resolver.resolveRequest` in `metro.config.js`.

## Plain HTML: nothing has a style {#cdn-nothing-is-styled}

If you host the files yourself, the `.wasm` file must be [next to `kbach.js`](/plain-html#host-the-files-yourself), and the page must come from a server, not straight from your disk.

## Plain HTML: no style for a moment {#cdn-the-page-shows-without-styles-for-a-moment}

That's [normal on the first visit](/plain-html#things-to-know).

## It's something else {#something-else}

[Tell us on GitHub](https://github.com/semsakadanupol/kbach/issues). The shortest code that shows the problem helps most.
