---
title: Fluid sizes & safe areas
description: Text and spacing that grow smoothly with the screen or a container, without breakpoints, and padding that stays clear of a phone's notch and home bar.
---

Two kinds of size on this page follow the device by themselves:

- A **fluid** size grows little by little as the screen gets wider, instead of jumping at a breakpoint.
- A **safe area** is the part of a phone's screen its notch, rounded corners and home bar cover. The `safe` classes keep your content out of it.

```html
<h1 class="text-fluid-5xl">A headline that fits every screen</h1>
<nav class="fixed bottom-0 pb-safe-or-4">…</nav>
```

Read it as: the headline is 34px on a small phone and grows to 48px on a laptop. The bar at the bottom has 16px of padding under its buttons, or more if the phone's home bar needs it.

Both are web only.

## I want to… {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| A headline that shrinks on a phone by itself | `text-fluid-5xl` |
| Roomier padding on bigger screens | `p-fluid-16` |
| To choose both ends myself | `p-fluid-4/16` |
| Sizes that follow a card, not the screen | `p-fluid-cq-8` |
| A bottom bar above the phone's home bar | `pb-safe-or-4` |
| A full-screen page without the covered parts | `h-screen-safe` |

## Fluid text {#fluid-text}

`text-fluid-` takes the names of the [font sizes](/typography#font-size). On a wide screen (1280px and up) each one is the ordinary size; on a phone it's smaller, and in between it grows with the screen:

| Class | On a phone (320px) | On a wide screen (1280px) |
| :-- | :-- | :-- |
| `text-fluid-base` | 15px | 16px |
| `text-fluid-xl` | 18px | 20px |
| `text-fluid-3xl` | 24px | 30px |
| `text-fluid-5xl` | 34px | 48px |
| `text-fluid-7xl` | 44px | 72px |
| `text-fluid-9xl` | 56px | 128px |

::classes text-fluid-sm text-fluid-base text-fluid-lg text-fluid-xl text-fluid-2xl text-fluid-3xl text-fluid-4xl text-fluid-5xl text-fluid-6xl text-fluid-7xl text-fluid-8xl text-fluid-9xl text-fluid-4xl/tight text-fluid-[1rem,3rem]

```preview
<p class="text-fluid-5xl/tight font-bold tracking-tight text-gray-12 dark:text-white">Make the window narrower and watch me.</p>
```

It still follows the text size people choose in their browser. A line height comes with it, as with `text-5xl`; change it with a slash (`text-fluid-5xl/tight`) or a `leading-*` class. For sizes of your own, write the smallest and the largest in brackets: `text-fluid-[1rem,3rem]`.

## Fluid spacing {#fluid-spacing}

`-fluid-` works on padding, margin, gap, width, height and everything else that takes a number from the [spacing scale](/spacing#scale):

- **One number** is the size on a wide screen, and a phone gets half of it: `p-fluid-16` goes from 32px to 64px.
- **Two numbers** are the two ends: `p-fluid-4/16` goes from 16px to 64px.

::classes p-fluid-8 p-fluid-16 px-fluid-4/12 my-fluid-24 gap-fluid-8 gap-fluid-4/12 w-fluid-64 h-fluid-10/20 p-fluid-[16px,80px]

```preview
<div class="grid grid-cols-2 gap-fluid-2/10 rounded-xl bg-gray-1 p-fluid-3/12 font-mono text-xs text-white dark:bg-gray-9">
  <div class="rounded-lg bg-sky-6 py-6 text-center">gap-fluid-2/10</div>
  <div class="rounded-lg bg-sky-6 py-6 text-center">p-fluid-3/12</div>
</div>
```

## By the container {#container}

A card in a narrow sidebar should have small padding even on a wide screen. Put `cq-` after `fluid-` and the size follows the nearest `@container` instead, growing from a 256px wide container to a 768px one:

::classes p-fluid-cq-8 gap-fluid-cq-2/6 text-fluid-cq-3xl

```html
<div class="@container">
  <div class="p-fluid-cq-8">
    <h3 class="text-fluid-cq-3xl">Follows the box it's in</h3>
  </div>
</div>
```

With no `@container` around it, it follows the screen, but by the container's widths. See [Container queries](/media-queries#container-queries).

## Fluid, or a breakpoint? {#fluid-or-breakpoint}

Use a fluid size for something that's only bigger or smaller, like a headline or a page's side padding. Use a [breakpoint](/media-queries#screen-size) when the layout changes, like one column becoming three. They work together: `md:p-fluid-16`.

Don't make everything fluid. Body text is comfortable at 16px on every screen, and a button doesn't need to grow.

## Safe areas {#safe-areas}

On a phone with a notch, a page can fill the whole screen, and then the notch and the home bar cover some of it. First the page has to ask for the whole screen, with `viewport-fit=cover` in its `<head>`:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

In Next.js that's `export const viewport = { viewportFit: 'cover' }` in your layout. Without it, the browser keeps the page out of those places itself, and every `safe` class is 0.

Then `safe` works like a size, on padding, margin and position:

| Class | The space on that side |
| :-- | :-- |
| `pt-safe` | Exactly the covered part, 0 on a phone without one |
| `pb-safe-or-4` | The covered part, but at least 16px. The usual choice |
| `pb-safe-offset-4` | The covered part and 16px more |
| `p-safe`, `px-safe`, `inset-safe` | Every side, or two, each by its own amount |
| `top-safe`, `bottom-safe-or-4` | The position of a `fixed` element |

::classes p-safe px-safe pt-safe pb-safe pb-safe-or-4 pb-safe-offset-4 mt-safe bottom-safe-or-4 inset-x-safe scroll-pt-safe h-screen-safe min-h-screen-safe h-dvh-safe h-safe-top h-safe-bottom

- **`h-screen-safe`** and `min-h-screen-safe` are as tall as the screen without its covered top and bottom.
- **`h-safe-top`** and `h-safe-bottom` are as tall as the covered part itself, for an empty box that fills it with color.

`pt-safe` next to `p-4` changes only the top, as `pt-8` would.

## Putting it together {#putting-it-together}

An app-like page with a bar at each end:

```html
<body class="min-h-screen">
  <header class="sticky top-0 bg-white px-safe-or-4 pt-safe-or-3 pb-3">
    <h1 class="text-fluid-2xl font-bold">Messages</h1>
  </header>
  <main class="p-fluid-4/12">…</main>
  <nav class="sticky bottom-0 flex justify-around bg-white pt-2 pb-safe-or-2">…</nav>
</body>
```

- The header's color reaches behind the notch, while its title stays below.
- `px-safe-or-4` matters when the phone is turned on its side and the notch is on the left.
- The bar at the bottom stays clear of the home bar, and has 8px under it on every other device.

## On React Native {#on-react-native}

Neither works in a phone app, where the CSS they use doesn't exist. For the notch and the home bar, use `useSafeAreaInsets()` from `react-native-safe-area-context`. On Expo Web both work.

## Common mistakes {#common-mistakes}

- **No `viewport-fit=cover`.** Every `safe` class is 0 without it.
- **Trying `safe` on a computer.** There's nothing to stay clear of there. Test on a phone with a notch, or in its simulator.
- **`p-fluid-4/16` read as "a quarter".** The slash is "from … to …", not a division.
- **Fluid everything.** If a size doesn't look wrong on a phone, leave it as it is.

## Recap {#recap}

- `text-fluid-5xl` and `p-fluid-16` grow from a 320px to a 1280px wide screen; `p-fluid-4/16` names both ends.
- `fluid-cq-` follows the `@container`.
- `pb-safe-or-4` keeps clear of the home bar, with at least 16px.
- `safe` needs `viewport-fit=cover`.
