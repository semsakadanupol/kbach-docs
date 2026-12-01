---
title: Screens
description: The breakpoints behind md:, lg: and the other screen-size variants. Add your own, or change the width of a built-in one, with extend.screens.
---

A page often needs a different layout on a phone and on a laptop: one column on a small screen, three on a big one. **Breakpoints** are the screen widths where the layout is allowed to change. This page explains Kbach's breakpoints, and how to add or move them.

## How a breakpoint works {#how-it-works}

Put a breakpoint's name and a colon in front of a class, and the class only applies **from that width up**:

```html
<div class="grid grid-cols-1 md:grid-cols-3">…</div>
```

Read it like this: one column on every screen, and **from 768px wide and up** (`md:`), three columns. A phone gets one column, a laptop three. You start with the phone layout and add breakpoints for bigger screens, which is called *mobile first*.

## The built-in breakpoints {#the-built-in-breakpoints}

| Name | From | Typical screen |
| :-- | :-- | :-- |
| `sm` | 640px | a large phone sideways |
| `md` | 768px | a tablet |
| `lg` | 1024px | a small laptop |
| `xl` | 1280px | a laptop |
| `2xl` | 1536px | a large desktop screen |

They work with any class: `md:flex`, `lg:text-xl`, `xl:px-12`, `2xl:max-w-7xl`.

## Add or move a breakpoint {#add-or-change-a-breakpoint}

Your design may have a width of its own, like a tablet layout at 900px. Add it in `extend.screens`, in pixels:

```js title="kbach.config.js"
export default {
  extend: {
    screens: {
      tablet: 900,  // a new breakpoint
      '3xl': 1920,  // a bigger one
      md: 800,      // a built-in one, moved from 768px to 800px
    },
  },
};
```

Now:

```html
<nav class="hidden tablet:flex">…</nav>        <!-- shown from 900px -->
<div class="max-w-7xl 3xl:max-w-screen-2xl">…</div>  <!-- wider from 1920px -->
<aside class="md:w-64">…</aside>                <!-- from 800px now, not 768px -->
```

A name that starts with a digit, like `3xl`, must be quoted in the config.

## Below a breakpoint: max- {#max}

Sometimes a style is only for small screens. Every breakpoint, built in or yours, also has a `max-` form that applies **below** its width:

```html
<button class="max-md:block hidden">Menu</button>  <!-- under 768px only -->
<p class="max-tablet:text-sm">…</p>                <!-- under 900px, with tablet: 900 -->
<aside class="md:max-xl:w-64">…</aside>            <!-- from 768px up to 1280px -->
```

The last one combines both: `md:` starts it, `max-xl:` stops it, so the class applies between the two widths.

## One-off widths {#one-off-widths}

For a width you need once, skip the config: `min-[900px]:flex` applies from 900px, `max-[900px]:hidden` below it. See [Screen sizes](/variants#responsive).

## On React Native {#on-react-native}

The same breakpoints, yours included, apply against the window width. An element with a screen-size class updates when the window changes, after the phone is rotated, for example.

## Try it {#try-it}

Open the [Playground](/playground). Write `<div class="bg-red-3 md:bg-green-3 p-8">Resize me</div>`, then use its device sizes, or drag the preview narrower: the box turns red below 768px. Then add `extend: { screens: { md: 1000 } }` to its `kbach.config.js` and watch it change at 1000px instead.

## Common mistakes {#common-mistakes}

- **Thinking `md:` means "only on tablets".** It means "from 768px up", laptops included. To stop at a width, add a `max-` breakpoint: `md:max-lg:…`.
- **Writing the desktop layout first.** `grid-cols-3 sm:grid-cols-1` is backwards. Start with the small screen, `grid-cols-1 md:grid-cols-3`.
- **Values with units.** Write `tablet: 900`, not `'900px'`.
- **An unquoted name starting with a digit.** `3xl: 1920` is a syntax error; write `'3xl': 1920`.

## Recap {#recap}

- `md:flex` means "from 768px wide and up"; the built-in names are `sm`, `md`, `lg`, `xl` and `2xl`.
- `extend.screens: { tablet: 900 }` adds `tablet:`; a built-in name there moves that breakpoint.
- `max-md:` applies below a breakpoint, and `md:max-xl:` between two.
- One-off widths: `min-[900px]:` and `max-[900px]:`.
