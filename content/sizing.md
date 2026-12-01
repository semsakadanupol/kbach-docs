---
title: Sizing
description: Width, height, size, min and max sizes, with the spacing scale, fractions, container sizes and viewport units.
---

Most boxes don't need a size at all. A block like a `<div>` is as wide as its parent and as tall as its content, which is usually right. Reach for a sizing class when that isn't what you want: an avatar that must be exactly 40px, a column that's half the width, a paragraph that shouldn't stretch across a wide screen.

```html
<img class="size-10 rounded-full" src="avatar.png" />
<p class="max-w-prose">A long paragraph…</p>
```

Read it as: the picture is 40px by 40px and round. The paragraph is never wider than a comfortable reading width, however wide the screen gets.

## The values you can use {#values}

Every sizing class takes the same kinds of values:

| Kind | Examples | Means |
| :-- | :-- | :-- |
| The spacing scale | `w-4`, `w-16`, `w-64` | The number × 4px: 16px, 64px, 256px |
| Fractions | `w-1/2`, `w-1/3`, `w-3/4` | A share of the parent's width |
| `full` | `w-full`, `h-full` | All of the parent (100%) |
| The screen | `w-screen`, `h-screen`, `h-dvh` | All of the browser window |
| Named sizes | `w-xs`, `max-w-md`, `max-w-7xl` | Fixed widths for content: `xs` is 20rem (320px), `md` is 28rem (448px) |
| Content | `w-fit`, `w-min`, `w-max` | As wide as what's inside |
| Your own | `w-[32rem]`, `h-[50vh]` | Any CSS size, in brackets |

`rem` is a size that follows the browser's text size: 1rem is 16px by default, and grows if someone sets a bigger text size in their browser.

## Width

`w-*` sets a box's width. On the web, a block is already as wide as its parent (`w-full` in effect), so you mostly use width for things that shouldn't be: a fixed sidebar (`w-64`), half a row (`w-1/2`), a button that hugs its label (`w-fit`).

::classes w-0 w-px w-4 w-16 w-64 w-1/2 w-1/3 w-2/3 w-full w-screen w-auto w-min w-max w-fit w-dvw w-svw w-lvw w-3xs w-xs w-sm w-md w-lg w-xl w-2xl w-7xl w-[32rem]

```preview
<div class="space-y-2 font-mono text-xs text-white">
  <div class="w-1/4 rounded-lg bg-sky-6 px-3 py-2">w-1/4</div>
  <div class="w-1/2 rounded-lg bg-sky-6 px-3 py-2">w-1/2</div>
  <div class="w-3/4 rounded-lg bg-sky-6 px-3 py-2">w-3/4</div>
  <div class="w-full rounded-lg bg-sky-6 px-3 py-2">w-full</div>
  <div class="w-fit rounded-lg bg-violet-6 px-3 py-2">w-fit: as wide as its content</div>
</div>
```

## Min and max width

Instead of a fixed width, you can set limits and let the box size itself in between:

- `max-w-*` says "never wider than this". It's the most useful sizing class of all. `max-w-prose` keeps a paragraph at a comfortable reading width (about 65 characters a line). `max-w-md mx-auto` makes a form or a card that stays a sensible size and sits in the middle of a big screen.
- `min-w-*` says "never narrower than this".

`min-w-0` solves a puzzle you'll meet sooner or later. A flex child won't shrink below the width of its content, so a long line of text pushes its row wider than the screen, and `truncate` seems to do nothing. `min-w-0` on that child lets it shrink, and the text then gets its `…`:

::classes min-w-0 min-w-full min-w-min min-w-max min-w-xs min-w-[20rem] max-w-none max-w-xs max-w-sm max-w-md max-w-lg max-w-xl max-w-2xl max-w-3xl max-w-7xl max-w-full max-w-prose max-w-[50ch]

```preview
<div class="space-y-3">
  <p class="max-w-xs rounded-lg bg-gray-1 p-3 text-sm text-gray-8 dark:(bg-gray-9 text-gray-3)"><b class="font-mono text-gray-12 dark:text-white">max-w-xs</b>: this paragraph stops growing at 20rem, however wide the page is.</p>
  <div class="flex max-w-sm gap-3 rounded-lg bg-gray-1 p-3 dark:bg-gray-9">
    <div class="size-10 shrink-0 rounded-full bg-amber-5"></div>
    <div class="min-w-0">
      <p class="font-mono text-sm font-semibold text-gray-12 dark:text-white">min-w-0</p>
      <p class="truncate text-sm text-gray-8 dark:text-gray-3">lets this long line truncate instead of pushing the box wider than its parent</p>
    </div>
  </div>
</div>
```

## Height

`h-*` sets a box's height. Normally a box is as tall as its content, and that's usually what you want, so a fixed height is mostly for things like icons, bars and image areas.

A percentage height (`h-1/2`, `h-full`) is a share of the **parent's** height, so it only works when the parent has a height of its own. If `h-full` seems to do nothing, check the parent.

For "the whole window", use `h-screen`. On a phone, the browser's address bar slides away as you scroll, so the window's height changes. `h-screen` follows it, so a full-screen layout never slides under the bar. (`h-dvh` is the same thing.) If you need a fixed height instead, `h-svh` is the height with the bar showing, and `h-lvh` with it hidden.

::classes h-0 h-px h-4 h-16 h-64 h-1/2 h-full h-screen h-dvh h-svh h-lvh h-auto h-min h-max h-fit h-[50vh]

```preview
<div class="flex h-40 items-end gap-3">
  <div class="h-1/4 w-14 rounded-lg bg-sky-6"></div>
  <div class="h-1/2 w-14 rounded-lg bg-sky-6"></div>
  <div class="h-3/4 w-14 rounded-lg bg-sky-6"></div>
  <div class="h-full w-14 rounded-lg bg-violet-6"></div>
  <div class="h-12 w-14 rounded-lg bg-pink-6"></div>
</div>
```

The parent is `h-40` (160px), so the bars are a quarter, half, three quarters and all of 160px. The last one is a fixed `h-12` (48px).

## Min and max height

`min-h-screen` is the classic: a page that's at least as tall as the window, so a short page's footer still sits at the bottom. `max-h-*` with `overflow-y-auto` gives you a box that grows with its content up to a limit, then scrolls, like a dropdown menu.

::classes min-h-0 min-h-full min-h-screen min-h-dvh min-h-[calc(100vh-4rem)] max-h-0 max-h-48 max-h-96 max-h-full max-h-screen max-h-dvh

## Size

`size-*` sets the width and the height together, to the same value. It's the quick way to make squares and circles: `size-10 rounded-full` is a 40px round avatar.

::classes size-0 size-4 size-6 size-8 size-10 size-12 size-16 size-full size-1/2 size-auto size-[72px]

```preview
<div class="flex items-center gap-4">
  <div class="size-6 rounded-full bg-sky-6"></div>
  <div class="size-10 rounded-full bg-sky-6"></div>
  <div class="size-14 rounded-full bg-sky-6"></div>
  <div class="size-20 rounded-2xl bg-violet-6"></div>
</div>
```

## Inline and block size

Width and height that follow the writing direction, for sites in languages that run top to bottom. `inline-*` is the size along a line of text (the width, in English), and `block-*` is the size across it (the height). If your site is in English, Khmer or another left-to-right language, `w-*` and `h-*` are all you need.

::classes inline-4 inline-full block-4 block-full

## Putting it together {#putting-it-together}

A sign-in card that's the full width on a phone, stops growing at `max-w-sm`, and sits in the middle of a big screen:

```preview
<div class="grid min-h-64 place-items-center rounded-xl bg-gray-1 p-4 dark:bg-gray-9">
  <div class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-10">
    <div class="mx-auto size-12 rounded-full bg-indigo-6"></div>
    <p class="mt-4 text-center font-semibold text-gray-12 dark:text-white">Welcome back</p>
    <div class="mt-4 h-10 w-full rounded-lg bg-gray-2 dark:bg-gray-9"></div>
    <div class="mt-3 h-10 w-full rounded-lg bg-indigo-6"></div>
  </div>
</div>
```

```html
<div class="grid min-h-screen place-items-center p-4">
  <div class="w-full max-w-sm …">
    <div class="mx-auto size-12 rounded-full"></div>
    …
  </div>
</div>
```

- `min-h-screen` makes the page at least as tall as the window, and `grid place-items-center` puts the card in the middle of it.
- `w-full max-w-sm` is the full width on a small phone, and never more than 24rem (384px) on anything bigger.
- `size-12 rounded-full` is the 48px round logo, and `mx-auto` centers it.
