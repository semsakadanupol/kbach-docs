---
title: Layout
description: Display, position, overflow, z-index, aspect ratio, columns, object fit and the other utilities that decide where a box goes and how it sits.
---

Every element on a page is a **box**. Layout classes decide where a box goes: does it sit in a line of text or take a line of its own, does it stay where the page puts it or float above everything, and what happens when its content doesn't fit.

If you're new to this, read the first three sections, Display, Position and Top/right/bottom/left. They cover most of what you'll use every day. The rest of the page solves one particular problem each, so skip ahead when you meet it.

Every table on these pages is made by the engine as you read it, with Kbach's default theme, so what you see is the CSS a new project gets. A class marked **Web only** does nothing on React Native; see [React Native](/react-native).

## I want to… {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Put children in a row | `flex` (then see [Flexbox and grid](/flexbox-grid)) |
| Hide something | `hidden` |
| Put a badge on the corner of a card | `relative` on the card, `absolute -top-2 -right-2` on the badge |
| Keep a header at the top while the page scrolls | `sticky top-0` |
| Make a long box scroll instead of spilling out | `overflow-y-auto` and a height |
| Keep a picture square, or 16:9 | `aspect-square`, `aspect-video` |
| Fill a box with a photo without stretching it | `object-cover` |

## Display

`display` decides how a box takes part in the page. There are two basic kinds:

- **block** boxes take a whole line, top to bottom, like a paragraph or a `<div>`.
- **inline** boxes sit inside a line of text, like a word or a `<span>`.

`inline-block` is in between: it stays in the line, but you can give it padding and a size like a block. `flex` and `grid` are blocks that arrange their **children**. They're how you build rows, columns and grids, and they have [their own page](/flexbox-grid).

`hidden` removes a box completely: it isn't drawn and takes no space. (`sr-only` hides it from sight but keeps it for screen readers; see [Accessibility](/accessibility).)

::classes block inline-block inline flex inline-flex grid inline-grid flow-root contents table inline-table table-row table-cell table-caption list-item hidden

```preview
<div class="space-y-3 text-sm text-gray-8 dark:text-gray-3">
  <p>
    This text has an <span class="inline-block rounded-md bg-sky-2 px-2 py-0.5 font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">inline-block</span>
    box that takes padding but stays in the line, and an <span class="inline rounded-md bg-amber-2 px-2 py-0.5 font-medium text-amber-10 dark:(bg-amber-10 text-amber-2)">inline</span> one that flows with it.
  </p>
  <div class="block rounded-md bg-violet-2 px-3 py-2 font-medium text-violet-10 dark:(bg-violet-10 text-violet-2)">block takes the whole line</div>
  <div class="flex gap-2">
    <div class="rounded-md bg-emerald-6 px-3 py-2 font-medium text-white">flex</div>
    <div class="rounded-md bg-emerald-6 px-3 py-2 font-medium text-white">puts children</div>
    <div class="rounded-md bg-emerald-6 px-3 py-2 font-medium text-white">in a row</div>
  </div>
</div>
```

A common use of `hidden` is with a breakpoint: `hidden md:block` is hidden on phones and shown from the `md` width up. See [Media queries](/media-queries).

## Position

Normally the page places boxes one after another, top to bottom. This is called the **normal flow**. Position classes let a box leave it:

| Class | What it does |
| :-- | :-- |
| `static` | The default: the box stays in the normal flow |
| `relative` | Stays in the flow, and becomes the **anchor** for `absolute` children |
| `absolute` | Leaves the flow and is placed against the nearest anchor |
| `fixed` | Leaves the flow and is placed against the browser window, so it stays put when you scroll |
| `sticky` | Scrolls with the page until it reaches an edge, then sticks there |

`absolute` and `relative` work as a pair. Put `relative` on the parent, `absolute` on the child, then say where with `top`, `right`, `bottom` and `left` (next section):

```html
<div class="relative">
  <span class="absolute top-2 right-2">New</span>
</div>
```

Read it as: the label is taken out of the flow and placed 8px from the top and 8px from the right **of the div**. Without `relative` on the div, it would be placed against the next anchor further out, often the whole page.

::classes static relative absolute fixed sticky

```preview
<div class="relative h-40 rounded-xl border-2 border-dashed border-gray-4 bg-gray-1 p-4 text-sm text-gray-8 dark:(border-gray-7 bg-gray-9 text-gray-3)">
  <p class="font-medium">relative parent</p>
  <div class="absolute right-4 bottom-4 rounded-lg bg-sky-6 px-3 py-2 font-medium text-white shadow-lg">absolute, right-4 bottom-4</div>
  <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-violet-6 px-3 py-2 font-medium text-white shadow-lg">centered</div>
</div>
```

`sticky` needs to know which edge to stick to: `sticky top-0` sticks to the top. Scroll this box:

```preview
<div class="h-40 overflow-y-auto rounded-xl bg-gray-1 text-sm text-gray-8 ring-1 ring-gray-3 dark:(bg-gray-9 text-gray-3 ring-gray-8)">
  <div class="sticky top-0 bg-sky-6 px-4 py-2 font-semibold text-white">sticky top-0: I stay at the top</div>
  <p class="p-4">Scroll down inside this box. The blue bar scrolls with the text until it reaches the top, then stays there while everything else moves under it.</p>
  <p class="p-4">This is how a page header or a table's heading row stays in view.</p>
  <p class="p-4">Keep going…</p>
  <p class="p-4">The end.</p>
</div>
```

## Top, right, bottom and left

These say **where** a positioned box goes: how far from each edge of its anchor. They take the same numbers as spacing (`top-4` is 16px; see [Spacing](/spacing)), fractions like `top-1/2` (half way), or `full` (100%).

- `inset-0` sets all four sides to 0, so the box covers its anchor exactly. It's handy for an overlay on a picture.
- `inset-x-*` sets left and right, and `inset-y-*` sets top and bottom.
- `start-*` and `end-*` follow the writing direction: left and right in English, swapped in right-to-left languages.
- A minus sign in front makes the value negative: `-top-2` pokes 8px **out** of the top.

::classes inset-0 inset-x-0 inset-y-0 inset-4 inset-1/2 inset-full top-0 top-4 top-1/2 right-0 bottom-0 left-0 left-full start-0 end-4 -top-2 inset-auto top-[3px]

```preview
<div class="flex flex-wrap gap-6">
  <div class="relative size-24 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="absolute top-0 left-0 size-8 rounded-lg bg-sky-6"></div></div>
  <div class="relative size-24 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="absolute inset-x-0 top-0 h-8 rounded-lg bg-sky-6"></div></div>
  <div class="relative size-24 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="absolute inset-y-0 right-0 w-8 rounded-lg bg-sky-6"></div></div>
  <div class="relative size-24 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="absolute inset-4 rounded-lg bg-sky-6"></div></div>
  <div class="relative size-24 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="absolute -top-2 -right-2 size-8 rounded-full bg-rose-6 ring-4 ring-white dark:ring-gray-10"></div></div>
</div>
```

From left to right: `top-0 left-0`, `inset-x-0 top-0`, `inset-y-0 right-0`, `inset-4`, and `-top-2 -right-2` for a notification dot.

## Z-index

When boxes overlap, which one is drawn on top? Normally, the one that comes later in the page. `z-*` changes that: a higher number is drawn on top of a lower one. It works on a box that has a position (`relative`, `absolute`, `fixed` or `sticky`) or sits inside a `flex` or `grid` parent. On a plain box it does nothing, so add `relative`.

`-z-*` sends a box behind the others. Leave gaps between your numbers (10, 20, 30…) so there's room to slot something in later.

::classes z-0 z-10 z-20 z-30 z-40 z-50 z-auto -z-10 z-[100]

```preview
<div class="flex -space-x-4">
  <div class="relative z-40 grid size-16 place-items-center rounded-full bg-sky-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">40</div>
  <div class="relative z-30 grid size-16 place-items-center rounded-full bg-violet-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">30</div>
  <div class="relative z-20 grid size-16 place-items-center rounded-full bg-pink-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">20</div>
  <div class="relative z-10 grid size-16 place-items-center rounded-full bg-amber-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">10</div>
</div>
```

The first circle comes first in the page, so it would normally be at the bottom. Its `z-40` puts it on top.

## Overflow

When the content is bigger than its box (a long text in a box with a fixed height, say), what happens to the part that doesn't fit?

| Class | The extra content… |
| :-- | :-- |
| `overflow-visible` | spills out over whatever is next (the default) |
| `overflow-hidden` | is cut off at the box's edge |
| `overflow-auto` | can be scrolled to, with a scrollbar only when needed |
| `overflow-scroll` | can be scrolled to, with a scrollbar always shown |

`overflow-x-*` and `overflow-y-*` handle one direction: `overflow-x-auto` is the usual choice for a wide table on a phone. `overflow-hidden` is also how a rounded card cuts its photo to the rounded corners.

::classes overflow-auto overflow-hidden overflow-clip overflow-visible overflow-scroll overflow-x-auto overflow-y-auto overflow-y-scroll

```preview
<div class="grid gap-4 sm:grid-cols-2">
  <div class="h-28 overflow-hidden rounded-xl bg-gray-1 p-3 text-sm text-gray-8 ring-1 ring-gray-3 dark:(bg-gray-9 text-gray-3 ring-gray-8)">
    <p class="mb-1 font-semibold text-gray-12 dark:text-white">overflow-hidden</p>
    Kbach turns utility classes into CSS on the web and into style objects on native, all from one Rust engine. This line is cut off where the box ends.
  </div>
  <div class="h-28 overflow-y-auto rounded-xl bg-gray-1 p-3 text-sm text-gray-8 ring-1 ring-gray-3 dark:(bg-gray-9 text-gray-3 ring-gray-8)">
    <p class="mb-1 font-semibold text-gray-12 dark:text-white">overflow-y-auto</p>
    Kbach turns utility classes into CSS on the web and into style objects on native, all from one Rust engine. This box scrolls instead, so nothing is lost.
  </div>
</div>
```

## Overscroll behavior

When you scroll to the end of a scrolling box and keep going, the browser starts scrolling the page behind it. That's annoying inside a menu or a chat panel. `overscroll-contain` stops it: the scroll ends with the box.

::classes overscroll-auto overscroll-contain overscroll-none overscroll-y-contain overscroll-x-none

## Aspect ratio

Keeps a box's width and height in proportion, whatever its width. `aspect-square` is 1 by 1, `aspect-video` is 16 by 9 (a video player). For any other ratio, write it as a fraction in brackets: `aspect-[4/3]`.

Give the box a width (or let it fill its column), and the height follows.

::classes aspect-square aspect-video aspect-auto aspect-[4/3]

```preview
<div class="grid grid-cols-3 gap-4 text-xs font-medium text-white">
  <div class="aspect-square grid place-items-center rounded-xl bg-sky-6">aspect-square</div>
  <div class="aspect-video grid place-items-center rounded-xl bg-violet-6">aspect-video</div>
  <div class="aspect-[4/3] grid place-items-center rounded-xl bg-pink-6">aspect-[4/3]</div>
</div>
```

## Object fit and position

A photo rarely has the same shape as the box you put it in. `object-*` decides what happens:

- `object-cover` fills the box and crops what's left over. Use it for thumbnails and cover photos.
- `object-contain` shows the whole picture and leaves empty space around it. Use it for logos and product shots.
- `object-fill` stretches the picture to the box's shape. It's rarely what you want.

When `object-cover` crops, `object-top`, `object-left` and the others choose which part stays in view (the middle, by default).

::classes object-contain object-cover object-fill object-none object-scale-down object-center object-top object-bottom object-left object-right-top object-[25%_75%]

```preview
<div class="grid grid-cols-3 gap-4 text-center font-mono text-xs text-gray-7 dark:text-gray-4">
  <figure>
    <img alt="" class="h-36 w-full rounded-xl bg-gray-2 object-cover dark:bg-gray-9" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='110' r='70' fill='%230369a1'/><circle cx='340' cy='50' r='30' fill='%23f59e0b'/></svg>" />
    <figcaption class="mt-2">object-cover</figcaption>
  </figure>
  <figure>
    <img alt="" class="h-36 w-full rounded-xl bg-gray-2 object-contain dark:bg-gray-9" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='110' r='70' fill='%230369a1'/><circle cx='340' cy='50' r='30' fill='%23f59e0b'/></svg>" />
    <figcaption class="mt-2">object-contain</figcaption>
  </figure>
  <figure>
    <img alt="" class="h-36 w-full rounded-xl bg-gray-2 object-fill dark:bg-gray-9" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='110' r='70' fill='%230369a1'/><circle cx='340' cy='50' r='30' fill='%23f59e0b'/></svg>" />
    <figcaption class="mt-2">object-fill</figcaption>
  </figure>
</div>
```

The same picture three times: cover crops the sides, contain leaves space above and below, fill squashes the circles.

## Columns

Flows text into columns like a newspaper: the text fills the first column, then carries on at the top of the next. Give a count (`columns-3`), or a width (`columns-xs`) and let the browser fit as many as there's room for. `gap-*` sets the space between them.

::classes columns-1 columns-2 columns-3 columns-4 columns-auto columns-3xs columns-xs columns-sm columns-[10rem]

```preview
<div class="columns-2 gap-6 text-sm leading-6 text-gray-8 sm:columns-3 dark:text-gray-3">
  <p class="mb-3">Kbach reads class names from your source at build time and writes the CSS they need to one file.</p>
  <p class="mb-3">On React Native, the same names become style objects when each element renders.</p>
  <p class="mb-3">In a plain HTML page, one script tag does the same thing in the browser.</p>
  <p class="mb-3">Colors have 12 shades, 1 the lightest and 12 the darkest.</p>
  <p class="mb-3">Variants like hover:, md: and dark: go in front of any class.</p>
  <p>Arbitrary values in brackets cover anything the scale doesn't.</p>
</div>
```

For cards in rows and columns, use a [grid](/flexbox-grid) instead: columns are for flowing text.

## Break before, after and inside

Where a column or a printed page is allowed to break. `break-inside-avoid` keeps a box (a card, a figure) in one piece instead of splitting it across two columns or pages. `break-before-page` starts a new printed page.

::classes break-before-auto break-before-page break-before-column break-after-avoid break-after-page break-inside-auto break-inside-avoid break-inside-avoid-page

## Box sizing

When you give a box `w-40` (160px) and `p-4`, is it 160px wide in total, or 160px plus the padding? With `box-border` it's 160px in total: padding and border fit inside. With `box-content` they're added on top.

Kbach's reset already gives every element `box-border`, which is the one that's easy to think about, so you'll rarely need either class.

::classes box-border box-content

## Box decoration break

When an inline box (a highlighted phrase, say) breaks over two lines, the browser normally draws it as one box cut in two. `box-decoration-clone` gives each line its own padding, rounded corners and background instead.

::classes box-decoration-clone box-decoration-slice

```preview
<p class="max-w-56 text-lg font-semibold leading-9">
  <span class="box-decoration-clone rounded-lg bg-linear-to-r from-sky-5 to-violet-6 px-2 py-1 text-white">One class set, three platforms</span>
</p>
```

## Float and clear

`float-left` and `float-right` push a box to one side and let the text wrap around it, like a picture in a magazine article. `clear-*` makes the next box start below the floats instead of next to them.

Floats are for text wrapping around something. To place boxes side by side, use [flex or grid](/flexbox-grid).

::classes float-left float-right float-start float-end float-none clear-left clear-right clear-both clear-start clear-end clear-none

```preview
<div class="flow-root text-sm leading-6 text-gray-8 dark:text-gray-3">
  <div class="float-left mr-4 mb-2 grid size-20 place-items-center rounded-xl bg-amber-5 text-2xl font-bold text-white">K</div>
  <p>The box on the left floats, so this text wraps around it. Kbach writes CSS for exactly the classes your files use, in a stable order, so the same classes always give the same stylesheet. Nothing runs in the browser to style the page.</p>
</div>
```

The parent has `flow-root`, so it grows to hold the floating box instead of letting it hang out the bottom.

## Isolation

`isolate` makes a box its own little world for `z-*` and blend modes: the numbers inside it only compete with each other, never with the rest of the page. Reach for it when a `-z-10` background disappears behind the page instead of staying behind its card.

::classes isolate isolation-auto

## Visibility

`invisible` hides a box but **keeps its space**, so nothing around it moves. `hidden` (under [Display](#display)) removes it, and the boxes around it close the gap.

::classes visible invisible collapse

```preview
<div class="flex gap-3 text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-6 px-4 py-2">one</div>
  <div class="invisible rounded-lg bg-sky-6 px-4 py-2">two</div>
  <div class="rounded-lg bg-sky-6 px-4 py-2">three</div>
</div>
```

"two" is still there, holding its place, just not drawn.

## Container

`container` is a quick way to keep a page's content from getting too wide on a big screen. It makes a box full width on a phone. Once the screen is 640px wide it stops at 640px, at 768px it stops at 768px, and so on up the [screen sizes](/screens). Add `mx-auto` to center it and `px-4` to keep the text off the edges:

```html
<main class="container mx-auto px-4">…</main>
```

::classes container

The sizes, the centering and the padding can be set once for the whole project; see [Container](/container).

## Putting it together {#putting-it-together}

A photo card with a badge in the corner, using the classes from this page:

```preview
<div class="relative w-64 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <img alt="" class="aspect-video w-full object-cover" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 200'><rect width='400' height='200' fill='%237dd3fc'/><circle cx='200' cy='110' r='70' fill='%230369a1'/><circle cx='340' cy='50' r='30' fill='%23f59e0b'/></svg>" />
  <span class="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-semibold text-gray-12">New</span>
  <div class="p-4">
    <p class="font-semibold text-gray-12 dark:text-white">Sunrise over the river</p>
    <p class="text-sm text-gray-7 dark:text-gray-4">The picture is cropped to 16:9 and the badge sits on top of it.</p>
  </div>
</div>
```

```html
<div class="relative overflow-hidden rounded-2xl">
  <img class="aspect-video w-full object-cover" src="…" />
  <span class="absolute top-3 left-3 …">New</span>
  …
</div>
```

- `relative` makes the card the anchor for the badge.
- `overflow-hidden` cuts the photo to the card's rounded corners.
- `aspect-video` with `object-cover` gives the photo a 16:9 shape and crops it to fit, without squashing it.
- `absolute top-3 left-3` places the badge 12px from the card's top-left corner.
