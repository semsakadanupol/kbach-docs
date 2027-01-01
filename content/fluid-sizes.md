---
title: Fluid sizes
description: Text and space that grow smoothly with the screen, and padding that stays clear of a phone's notch and home bar.
---

```preview mark="text-fluid-5xl p-fluid-4/16"
<div class="rounded-xl bg-gray-2 p-fluid-4/16 dark:bg-gray-9">
  <p class="text-fluid-5xl font-bold tracking-tight text-gray-12 dark:text-white">Make the window narrower</p>
</div>
```

The headline is 34px on a small phone and 48px on a laptop. In between, it grows little by little, with no breakpoints. The padding goes from 16px to 64px the same way.

> [!NOTE]
> Everything on this page is web only. In a phone app, use `useSafeAreaInsets()` from `react-native-safe-area-context` for the notch and the home bar.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A headline that's smaller on a phone | `text-fluid-5xl` |
| Padding that's half as big on a phone | `p-fluid-16` |
| To choose both ends | `p-fluid-4/16` |
| A size that follows a card, not the screen | `p-fluid-cq-8` |
| A bottom bar clear of the home bar | `pb-safe-or-4` |

## Text {#fluid-text}

The names are the [text sizes](/typography#font-size). From a 1280px screen up, each one is the ordinary size:

| Class | 320px screen | 1280px screen |
| :-- | :-- | :-- |
| `text-fluid-base` | 15px | 16px |
| `text-fluid-xl` | 18px | 20px |
| `text-fluid-3xl` | 24px | 30px |
| `text-fluid-5xl` | 34px | 48px |
| `text-fluid-7xl` | 44px | 72px |
| `text-fluid-9xl` | 56px | 128px |

For your own sizes, write the smallest and the largest in brackets: `text-fluid-[1rem,3rem]`.

::classes text-fluid-sm text-fluid-base text-fluid-lg text-fluid-xl text-fluid-2xl text-fluid-3xl text-fluid-4xl text-fluid-5xl text-fluid-6xl text-fluid-7xl text-fluid-8xl text-fluid-9xl text-fluid-4xl/tight text-fluid-[1rem,3rem]

## Space {#fluid-spacing}

`-fluid-` goes in any class that takes a [spacing number](/spacing#scale): padding, margin, gap, width, height.

- **One number:** the size on a wide screen. A phone gets half. `p-fluid-16` goes from 32px to 64px.
- **Two numbers:** from and to. `p-fluid-4/16` goes from 16px to 64px.

::classes p-fluid-8 p-fluid-16 px-fluid-4/12 my-fluid-24 gap-fluid-8 gap-fluid-4/12 w-fluid-64 h-fluid-10/20 p-fluid-[16px,80px]

## By the box, not the screen {#container}

A card in a narrow sidebar needs small padding, even on a wide screen. `cq-` follows the nearest [`@container`](/responsive-design#container-queries), from 256px wide to 768px:

```html
<div class="@container">
  <div class="p-fluid-cq-8">
    <h3 class="text-fluid-cq-3xl">Follows the box it's in</h3>
  </div>
</div>
```

::classes p-fluid-cq-8 gap-fluid-cq-2/6 text-fluid-cq-3xl

## Fluid, or a breakpoint? {#fluid-or-breakpoint}

- **Fluid** when only the size changes: a headline, the sides of a page.
- **A [breakpoint](/responsive-design#screen-size)** when the layout changes: one column becomes three.
- **Neither** for body text and buttons. They're fine at one size.

## Clear of the notch {#safe-areas}

A phone's notch and home bar can cover part of a page. The `safe` classes add just enough space:

```html
<nav class="fixed inset-x-0 bottom-0 bg-white pb-safe-or-4">…</nav>
```

| Class | The space |
| :-- | :-- |
| `pb-safe` | As big as the covered part, and 0 where nothing is covered |
| `pb-safe-or-4` | The same, but at least 16px. The usual choice |
| `pb-safe-offset-4` | The covered part, and 16px more |

It works on padding, margin and position: `pt-safe`, `px-safe-or-4`, `bottom-safe-or-4`. `h-screen-safe` is the screen without its covered top and bottom.

> [!WARNING] Nothing happens?
> The page has to ask for the whole screen first, in its `<head>`. In Next.js, that's `export const viewport = { viewportFit: 'cover' }` in your layout.
>
> ```html
> <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
> ```
>
> Then look at it on a phone with a notch, or a simulator. A computer has nothing to stay clear of.

::classes p-safe px-safe pt-safe pb-safe pb-safe-or-4 pb-safe-offset-4 m-safe mt-safe bottom-safe-or-4 inset-safe inset-x-safe scroll-pt-safe h-screen-safe min-h-screen-safe h-dvh-safe h-safe-top h-safe-bottom
