---
title: Media and device variants
nav: Media, devices
description: Style for the screen size, dark mode, reduced motion, print, touch screens, high contrast and text direction, size children by their container, and react to scrolling, with media and feature variants.
---

Some styles depend on the **device** and the **person's settings**, not on the element: a wider layout on a big screen, darker colors when the system is in dark mode, no animation for someone who turned motion off, no menu when printing. These variants ask the browser about the screen and the settings, and apply only when the answer is yes.

## Screen size {#screen-size}

The most used one. `md:flex` applies from 768px wide and up; write the phone layout first, then add the bigger screens:

```html
<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">…</div>
```

`sm:` (640px), `md:` (768px), `lg:` (1024px), `xl:` (1280px) and `2xl:` (1536px) are built in, `max-md:` applies below a size, and `min-[900px]:` / `max-[900px]:` take any width. [Screens](/screens) teaches them step by step, including your own breakpoints.

## Dark mode {#dark-mode}

`dark:` applies in dark mode. By default it follows the system setting; with `darkMode: 'class'` a button can switch it:

```preview
<div class="max-w-sm rounded-xl bg-white p-4 text-gray-12 ring-1 ring-gray-3 dark:(bg-gray-12 text-gray-1 ring-gray-9)">Switch this site's theme with the moon button: this box follows with dark:.</div>
```

See [Dark mode](/dark-mode) for the toggle, and [Theme colors](/theme-colors#colors-for-light-and-dark-mode) for colors that switch by themselves.

## Less motion: motion-safe and motion-reduce {#motion}

Some people get dizzy from movement on screen and turn animations off in their system settings ("reduce motion"). Respect it:

| Variant | Applies when |
| :-- | :-- |
| `motion-safe:` | the person has **not** asked for less motion |
| `motion-reduce:` | the person **has** asked for less motion |

```html
<div class="motion-safe:animate-bounce">↓</div>
<button class="transition motion-reduce:transition-none hover:-translate-y-1">…</button>
```

Put animations behind `motion-safe:`, and they play only for people who are fine with them. See [Reduced motion](/transitions-animation#reduced-motion).

## Every media and feature variant {#every-variant}

| Variant | Applies when |
| :-- | :-- |
| `dark:` | Dark mode |
| `motion-safe:` `motion-reduce:` | The reduced-motion setting is off, or on |
| `contrast-more:` `contrast-less:` | The person asked for more, or less, contrast |
| `forced-colors:` | Forced colors are on (Windows high contrast) |
| `inverted-colors:` | The screen's colors are inverted |
| `print:` | Printing, or saving as PDF |
| `portrait:` `landscape:` | The screen is taller than wide, or wider than tall |
| `pointer-fine:` `pointer-coarse:` `pointer-none:` | The main pointer is a mouse, a finger, or there's none |
| `any-pointer-fine:` `any-pointer-coarse:` `any-pointer-none:` | The same, for any pointer the device has |
| `noscript:` | JavaScript is off |
| `rtl:` `ltr:` | The text runs right to left (Arabic, Hebrew) or left to right |
| `supports-grid:` `supports-[display:grid]:` | The browser supports a property, or a property with a value |
| `starting:` | The first frame an element appears, for enter transitions (`@starting-style`) |

A few in use:

```html
<nav class="print:hidden">…</nav>                         <!-- not on paper -->
<button class="pointer-coarse:py-3">…</button>             <!-- bigger to tap with a finger -->
<span class="ltr:ml-2 rtl:mr-2">→</span>                   <!-- space on the right side for each language -->
<div class="border contrast-more:(border-2 border-black)">…</div>
```

`not-` flips any of them: `not-print:`, `not-forced-colors:`, `not-dark:`, `not-md:`.

## Size by the container: @ {#container-queries}

A screen-size variant looks at the **window**. A component in a narrow sidebar on a wide screen still gets the wide layout. Container queries look at the **parent** instead. Mark the parent with `@container`, then size the children with `@` variants:

```html
<div class="@container">
  <div class="flex flex-col @md:flex-row">…</div>
</div>
```

Now the children go side by side when the **parent** is at least 28rem (448px) wide, wherever it sits on the page. The sizes are smaller than the screen ones:

| Variant | From | Variant | From |
| :-- | :-- | :-- | :-- |
| `@3xs:` | 16rem (256px) | `@xl:` | 36rem (576px) |
| `@2xs:` | 18rem (288px) | `@2xl:` | 42rem (672px) |
| `@xs:` | 20rem (320px) | `@3xl:` | 48rem (768px) |
| `@sm:` | 24rem (384px) | `@4xl:` | 56rem (896px) |
| `@md:` | 28rem (448px) | `@5xl:` | 64rem (1024px) |
| `@lg:` | 32rem (512px) | `@6xl:` | 72rem (1152px) |
|  |  | `@7xl:` | 80rem (1280px) |

`@max-md:` applies below a size, and `@min-[...]:` / `@max-[...]:` take any width. Name a container when they're nested: `@container/sidebar` on the parent, `@md/sidebar:` on a child. `@container-size` also tracks the height, for the `cqh` and `cqb` units.

## By the scroll: stuck, snapped and scrollable {#scroll-state}

A header with `sticky top-0` scrolls with the page until it reaches the top, and stays there. It often wants a shadow then, and only then. `stuck:` knows when. Mark the sticky element with `@container-scroll-state`, and put `stuck:` on something **inside** it:

```preview
<div class="h-56 overflow-y-auto rounded-xl bg-gray-1 dark:bg-gray-9">
  <p class="p-6 text-sm text-gray-8 dark:text-gray-3">Scroll this box ↓</p>
  <div class="sticky top-0 @container-scroll-state">
    <div class="bg-white px-6 py-3 font-semibold text-gray-12 transition stuck:(bg-indigo-6 text-white shadow-lg) dark:bg-gray-10 dark:text-white">Stuck to the top?</div>
  </div>
  <div class="space-y-3 p-6 text-sm text-gray-8 dark:text-gray-3">
    <p>The bar turns blue while it's held at the top.</p><p>Row 2</p><p>Row 3</p><p>Row 4</p><p>Row 5</p><p>Row 6</p><p>Row 7</p><p>Row 8</p>
  </div>
</div>
```

```html
<header class="sticky top-0 @container-scroll-state">
  <div class="transition stuck:shadow-lg">…</div>
</header>
```

| Variant | `@container-scroll-state` goes on | Applies when |
| :-- | :-- | :-- |
| `stuck:` `stuck-top:` `stuck-bottom:` `stuck-left:` `stuck-right:` | The `sticky` element | It's held at an edge |
| `snapped:` `snapped-x:` `snapped-y:` | An item with `snap-center` or `snap-start` | The scroller rests on it |
| `scrollable:` `scrollable-top:` `scrollable-bottom:` `scrollable-left:` `scrollable-right:` | The scrolling box | There's more that way: a "more below" arrow, or a "back to top" button |

`not-` works too: `not-snapped:opacity-50` fades the slides next to the current one.

Chrome and Edge can do this. Other browsers never apply these classes, so use them for extras, not for anything people need.

## On React Native {#on-react-native}

`dark:` and the screen sizes work on a phone, against the system's color scheme and the window width. The other variants on this page, and container queries, do nothing there, with no error; they work on Expo Web. See [Variants on React Native](/variants#on-react-native).

## Try it {#try-it}

In the [Playground](/playground), write `<div class="bg-rose-3 md:bg-emerald-3 p-6 print:hidden">…</div>`, then use its device sizes to see `md:` switch. Wrap two boxes in `@container` with `flex flex-col @md:flex-row`, and resize the preview.

## Common mistakes {#common-mistakes}

- **Desktop first.** `grid-cols-4 sm:grid-cols-1` is backwards; start with the phone: `grid-cols-1 lg:grid-cols-4`.
- **Animations with no `motion-safe:`.** Some people get sick from them; it's one prefix.
- **`stuck:` on the sticky element itself.** It goes on an element inside it.
- **`@md:` with no `@container` parent.** A container query needs a parent marked `@container`.
- **Confusing `md:` and `@md:`.** `md:` is the window (768px), `@md:` the parent (448px).

## Recap {#recap}

- `md:` and friends: the screen width. `dark:`: dark mode.
- `motion-safe:` for animations, `print:`, `pointer-coarse:`, `contrast-more:`, `rtl:` and more for the device and the person's settings.
- `not-` flips any of them.
- `@container` on a parent, `@md:` on a child: size by the parent, not the window.
