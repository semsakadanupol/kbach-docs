---
title: Layout in pictures
nav: Layout in pictures
description: Fit, fill, share, limit and line up. The few ideas behind almost every screen, each in one picture.
---

```preview mark="flex flex-1"
<div class="flex items-center gap-3 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-gray-8 px-4 py-3">Fit</div>
  <div class="flex-1 rounded-lg bg-sky-8 px-4 py-3">Fill</div>
  <div class="rounded-lg bg-gray-8 px-4 py-3">Fit</div>
</div>
```

For every box, ask two questions: **how big is it**, and **where does it sit?** This page answers both in pictures. Each picture links to the page with all the classes.

## How big is it? {#size}

### Fit: as big as its content {#fit}

A button is as wide as its label. In a flex row that's what you get with no class:

```preview mark="flex"
<div class="flex gap-3 text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-8 px-4 py-3">Save</div>
  <div class="rounded-lg bg-sky-8 px-4 py-3">Save and close</div>
</div>
```

Outside a row, `w-fit` does it.

### Fill: all the space that's left {#fill}

`flex-1` on the box that should grow. The others keep their size:

```preview mark="flex-1"
<div class="flex gap-3 text-center text-sm font-medium text-white">
  <div class="flex-1 rounded-lg bg-sky-8 px-4 py-3">Message</div>
  <div class="rounded-lg bg-gray-8 px-4 py-3">Send</div>
</div>
```

### Even: the same size for all {#even}

`grid-cols-3` makes three equal columns, however long the text is. In a flex row, `flex-1` on every child does it:

```preview mark="grid grid-cols-3"
<div class="grid grid-cols-3 gap-3 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-8 px-2 py-3">Day</div>
  <div class="rounded-lg bg-sky-8 px-2 py-3">Week</div>
  <div class="rounded-lg bg-sky-8 px-2 py-3">All time</div>
</div>
```

### Shares: one bigger than the other {#shares}

`flex-2` gets twice as much as `flex-1`:

```preview mark="flex-2 flex-1"
<div class="flex gap-3 text-center text-sm font-medium text-white">
  <div class="flex-2 rounded-lg bg-sky-8 py-3">Article</div>
  <div class="flex-1 rounded-lg bg-gray-8 py-3">Related</div>
</div>
```

### Limit: grow, but only so far {#limit}

`max-w-*` fills a phone and stops growing on a big screen. `mx-auto` keeps it in the middle:

```preview mark="mx-auto max-w-xs"
<div class="rounded-lg bg-gray-2 p-3 dark:bg-gray-9">
  <div class="mx-auto max-w-xs rounded-lg bg-sky-8 py-3 text-center text-sm font-medium text-white">Never wider than 320px</div>
</div>
```

All the sizes: [Sizing](/sizing). More on sharing a row: [Flexbox](/flexbox#share).

## Where does it sit? {#place}

`justify-*` moves the children **along** the row, and `items-*` moves them **across** it.

### In the middle {#center}

```preview mark="flex items-center justify-center"
<div class="flex h-28 items-center justify-center rounded-lg bg-gray-2 dark:bg-gray-9">
  <div class="rounded-lg bg-sky-8 px-4 py-3 text-sm font-medium text-white">Centered both ways</div>
</div>
```

### One on each side {#apart}

```preview mark="justify-between"
<div class="flex items-center justify-between rounded-lg bg-gray-2 p-3 text-sm font-medium text-white dark:bg-gray-9">
  <div class="rounded-lg bg-sky-8 px-4 py-3">Back</div>
  <div class="rounded-lg bg-sky-8 px-4 py-3">Next</div>
</div>
```

### Everything at the end {#end}

```preview mark="justify-end"
<div class="flex justify-end gap-3 rounded-lg bg-gray-2 p-3 text-sm font-medium text-white dark:bg-gray-9">
  <div class="rounded-lg bg-gray-8 px-4 py-3">Cancel</div>
  <div class="rounded-lg bg-sky-8 px-4 py-3">Save</div>
</div>
```

### Only the last one at the end {#push}

`ml-auto` takes the free space on its left, so it pushes itself away from the others:

```preview mark="ml-auto"
<div class="flex gap-3 rounded-lg bg-gray-2 p-3 text-sm font-medium text-white dark:bg-gray-9">
  <div class="rounded-lg bg-gray-8 px-4 py-3">Home</div>
  <div class="rounded-lg bg-gray-8 px-4 py-3">Prices</div>
  <div class="ml-auto rounded-lg bg-sky-8 px-4 py-3">Sign in</div>
</div>
```

All of them: [justify](/flexbox#justify) and [align](/flexbox#align).

## When space runs out {#priority}

Decide what matters most, and let the rest give way. Here the picture and the price always show, and the name is cut short:

```preview mark="shrink-0 min-w-0 flex-1 truncate"
<div class="flex max-w-60 items-center gap-3 rounded-xl bg-white p-3 text-sm text-gray-12 ring-1 ring-gray-3 dark:(bg-gray-10 text-white ring-gray-8)">
  <div class="size-10 shrink-0 rounded-lg bg-sky-8"></div>
  <p class="min-w-0 flex-1 truncate">Wireless headphones, black</p>
  <p class="shrink-0 font-semibold">$249</p>
</div>
```

| What should happen | Use |
| :-- | :-- |
| It never gets smaller | `shrink-0` |
| Its text ends with … | `min-w-0 truncate` |
| Boxes move to a new line | `flex-wrap` |
| It leaves on a small screen | `hidden sm:block` |
| It scrolls sideways | `overflow-x-auto` |

## Change it with the screen {#screens}

Write the phone's layout first, then what changes on a wider screen. This is a column on a phone and a row from 640px:

```preview mark="flex-col sm:flex-row"
<div class="flex flex-col gap-3 text-center text-sm font-medium text-white sm:flex-row">
  <div class="rounded-lg bg-gray-8 px-6 py-3">Menu</div>
  <div class="flex-1 rounded-lg bg-sky-8 py-3">Page</div>
</div>
```

`sm:` and the others are on [Responsive design](/responsive-design).

## Which one do I need? {#which}

| You have | Use |
| :-- | :-- |
| Things in one row or one column | [Flexbox](/flexbox) |
| Cards, or columns that line up from row to row | [Grid](/grid) |
| A badge on a corner, a header that stays | [Position](/positioning) |
| Space around or between things | [Spacing](/spacing) |
| Long text in columns, like a newspaper | [Columns](/columns) |
