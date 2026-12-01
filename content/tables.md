---
title: Tables
description: Border collapse and spacing, table layout and caption side.
---

A `<table>` shows data in rows and columns: a price list, a schedule, a comparison. You style its cells with the classes you already know (padding, borders, colors, text). The few classes on this page are for the things only tables have: how the cell borders meet, the gaps between cells, and how the columns get their widths.

```html
<table class="w-full border-collapse text-left text-sm">
  <tr><th class="border border-gray-3 px-4 py-2">Name</th>…</tr>
</table>
```

Read it as: the table is full width, its cells share their border lines, the text is small and lined up on the left. Each cell has a gray border and some padding.

Tables are web only: React Native has no `<table>`, so lay rows out with `flex-row` views instead.

## Border collapse

When every cell has a border, two cells side by side have two lines between them. `border-collapse` merges them into **one** line, which is what you usually want for a grid of cells. `border-separate` keeps each cell's own border, with a gap between the cells (see the next section).

::classes border-collapse border-separate

```preview
<table class="w-full max-w-md border-collapse overflow-hidden rounded-xl text-left text-sm">
  <thead class="bg-gray-2 text-gray-12 dark:(bg-gray-9 text-white)">
    <tr><th class="border border-gray-3 px-4 py-2 font-semibold dark:border-gray-8">Package</th><th class="border border-gray-3 px-4 py-2 font-semibold dark:border-gray-8">For</th></tr>
  </thead>
  <tbody class="text-gray-8 dark:text-gray-3">
    <tr><td class="border border-gray-3 px-4 py-2 font-mono dark:border-gray-8">@kbach/react</td><td class="border border-gray-3 px-4 py-2 dark:border-gray-8">React on the web</td></tr>
    <tr><td class="border border-gray-3 px-4 py-2 font-mono dark:border-gray-8">@kbach/react-native</td><td class="border border-gray-3 px-4 py-2 dark:border-gray-8">Android, iOS, Expo</td></tr>
    <tr><td class="border border-gray-3 px-4 py-2 font-mono dark:border-gray-8">@kbach/browser</td><td class="border border-gray-3 px-4 py-2 dark:border-gray-8">Plain HTML</td></tr>
  </tbody>
</table>
```

## Border spacing

The gap between the cells of a `border-separate` table, on the spacing scale: `border-spacing-2` is 8px. `border-spacing-x-*` and `border-spacing-y-*` set one direction. With a gap, each cell can be a little rounded tile of its own:

::classes border-spacing-0 border-spacing-1 border-spacing-2 border-spacing-4 border-spacing-x-4 border-spacing-y-1

```preview
<table class="border-separate border-spacing-2 text-left text-sm">
  <tbody class="text-gray-12 dark:text-white">
    <tr><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">sm</td><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">640px</td></tr>
    <tr><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">md</td><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">768px</td></tr>
    <tr><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">lg</td><td class="rounded-lg bg-sky-2 px-4 py-2 dark:bg-sky-10">1024px</td></tr>
  </tbody>
</table>
```

## Table layout

How the browser decides the columns' widths:

- `table-auto` (the default) reads the whole table and makes each column as wide as its content needs.
- `table-fixed` uses the widths you set on the first row (like `w-1/2` on a `<th>`) and shares the rest evenly, without reading the rest of the content. The columns stay put when the content changes, and a long cell gets cut off (with `truncate`) instead of stretching its column.

::classes table-auto table-fixed

```preview
<table class="w-full table-fixed text-left text-sm">
  <thead class="text-gray-12 dark:text-white">
    <tr class="border-b border-gray-3 dark:border-gray-8"><th class="w-1/2 py-2 font-semibold">Class</th><th class="py-2 font-semibold">Shade</th><th class="py-2 font-semibold">Use</th></tr>
  </thead>
  <tbody class="text-gray-8 dark:text-gray-3">
    <tr class="border-b border-gray-3 dark:border-gray-8"><td class="truncate py-2 pr-4 font-mono">bg-sky-1</td><td class="py-2">1</td><td class="py-2">Page tint</td></tr>
    <tr><td class="truncate py-2 pr-4 font-mono">bg-sky-6</td><td class="py-2">6</td><td class="py-2">Solid</td></tr>
  </tbody>
</table>
```

The first column is `w-1/2`, and the other two share the other half evenly.

## Caption side

A `<caption>` is a table's title or note. It sits above the table by default, and `caption-bottom` moves it underneath, like the note under a chart.

::classes caption-top caption-bottom

```preview
<table class="w-full max-w-sm text-left text-sm">
  <caption class="caption-bottom pt-3 text-xs text-gray-7 dark:text-gray-4">Default breakpoints, all min-width.</caption>
  <tbody class="text-gray-12 dark:text-white">
    <tr class="border-b border-gray-3 dark:border-gray-8"><td class="py-2 font-mono">md</td><td class="py-2 text-right">768px</td></tr>
    <tr><td class="py-2 font-mono">lg</td><td class="py-2 text-right">1024px</td></tr>
  </tbody>
</table>
```

## Putting it together {#putting-it-together}

Most modern tables skip the boxes around every cell. Instead they use a line between the rows, a light heading row, and stripes or a hover color to help the eye follow a row across:

```preview
<div class="max-w-md overflow-x-auto rounded-xl ring-1 ring-gray-3 dark:ring-gray-8">
  <table class="w-full text-left text-sm">
    <thead class="bg-gray-1 text-xs tracking-wide text-gray-7 uppercase dark:(bg-gray-9 text-gray-4)">
      <tr><th class="px-4 py-2 font-semibold">Plan</th><th class="px-4 py-2 font-semibold">Seats</th><th class="px-4 py-2 text-right font-semibold">Price</th></tr>
    </thead>
    <tbody class="divide-y divide-gray-3 text-gray-12 dark:(divide-gray-8 text-white)">
      <tr class="hover:bg-gray-1 dark:hover:bg-gray-9"><td class="px-4 py-2">Free</td><td class="px-4 py-2">1</td><td class="px-4 py-2 text-right tabular-nums">$0</td></tr>
      <tr class="hover:bg-gray-1 dark:hover:bg-gray-9"><td class="px-4 py-2">Team</td><td class="px-4 py-2">10</td><td class="px-4 py-2 text-right tabular-nums">$29</td></tr>
      <tr class="hover:bg-gray-1 dark:hover:bg-gray-9"><td class="px-4 py-2">Business</td><td class="px-4 py-2">50</td><td class="px-4 py-2 text-right tabular-nums">$99</td></tr>
    </tbody>
  </table>
</div>
```

```html
<div class="overflow-x-auto rounded-xl ring-1 ring-gray-3">
  <table class="w-full text-left text-sm">
    <thead class="bg-gray-1 text-xs uppercase">…</thead>
    <tbody class="divide-y divide-gray-3">
      <tr class="hover:bg-gray-1">… <td class="text-right tabular-nums">$29</td></tr>
    </tbody>
  </table>
</div>
```

- The wrapper's `overflow-x-auto` lets a wide table scroll sideways on a phone instead of breaking the page. Its `rounded-xl ring-1` draws the rounded outline that a table can't easily have itself.
- `divide-y` on the `<tbody>` draws a line between the rows, and `hover:bg-gray-1` highlights the row under the mouse.
- The prices are `text-right tabular-nums`, so their digits line up.
