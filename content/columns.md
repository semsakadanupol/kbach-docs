---
title: Columns & floats
nav: Columns & floats
description: Flow long text into columns like a newspaper, or wrap it around a picture.
---

```preview mark="columns-2 sm:columns-3"
<div class="columns-2 gap-6 text-sm leading-6 text-gray-12 sm:columns-3 dark:text-gray-2">
  <p>The text fills the first column from top to bottom, then carries on at the top of the next one, as in a newspaper. You don't choose where it breaks: the browser keeps the columns about as tall as each other, and moves the breaks when the screen changes.</p>
</div>
```

Columns are for text that **flows**. For cards in rows, use a [grid](/grid).

## How many columns {#columns}

A number says how many (`columns-3`). A size says how wide, and as many as fit are made (`columns-xs`). `gap-*` is the space between them.

::classes columns-1 columns-2 columns-3 columns-4 columns-auto columns-3xs columns-xs columns-sm columns-[10rem]

## Keep a box in one piece {#breaks}

A box at the end of a column can be split in two. `break-inside-avoid` keeps it whole:

```preview mark="break-inside-avoid"
<div class="columns-2 gap-4 text-sm font-medium text-white">
  <div class="mb-4 h-16 break-inside-avoid rounded-lg bg-sky-8 p-3">One</div>
  <div class="mb-4 h-24 break-inside-avoid rounded-lg bg-indigo-7 p-3">Two</div>
  <div class="mb-4 h-20 break-inside-avoid rounded-lg bg-gray-8 p-3">Three</div>
  <div class="h-16 break-inside-avoid rounded-lg bg-sky-8 p-3">Four</div>
</div>
```

These work on paper too: `break-before-page` starts a new page when it's printed.

::classes break-inside-avoid break-inside-auto break-inside-avoid-page break-before-auto break-before-page break-before-column break-after-avoid break-after-page

## Wrap text around a picture {#float}

```preview mark="flow-root float-left"
<div class="flow-root text-sm leading-6 text-gray-12 dark:text-gray-2">
  <div class="float-left mr-4 mb-2 size-20 rounded-xl bg-sky-8"></div>
  <p>The box floats to the left, so the text runs down its side and carries on under it. Its parent has flow-root, which makes the parent tall enough to hold the box when the text is short.</p>
</div>
```

`clear-both` starts a box below a floating one. To put boxes side by side, use [flexbox](/flexbox), not floats.

::classes float-left float-right float-start float-end float-none clear-left clear-right clear-both clear-start clear-end clear-none

## A highlight over two lines {#box-decoration-break}

`box-decoration-clone` gives each line its own padding and round corners:

```preview mark="box-decoration-clone"
<p class="max-w-56 text-lg leading-10 font-semibold text-white">
  <span class="rounded-lg bg-sky-8 box-decoration-clone px-3 py-1">One set of classes for every platform</span>
</p>
```

::classes box-decoration-clone box-decoration-slice
