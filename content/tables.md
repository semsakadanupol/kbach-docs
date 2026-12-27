---
title: Tables
description: A clean table that scrolls on a phone, and the classes only tables have.
---

```preview mark="overflow-x-auto w-full divide-y text-right tabular-nums"
<div class="overflow-x-auto rounded-xl ring-1 ring-gray-4 dark:ring-gray-8">
  <table class="w-full text-left text-sm text-gray-12 dark:text-white">
    <thead class="bg-gray-2 dark:bg-gray-9">
      <tr><th class="px-4 py-2">Plan</th><th class="px-4 py-2">Seats</th><th class="px-4 py-2 text-right">Price</th></tr>
    </thead>
    <tbody class="divide-y divide-gray-4 dark:divide-gray-8">
      <tr><td class="px-4 py-2">Free</td><td class="px-4 py-2">1</td><td class="px-4 py-2 text-right tabular-nums">$0</td></tr>
      <tr><td class="px-4 py-2">Team</td><td class="px-4 py-2">10</td><td class="px-4 py-2 text-right tabular-nums">$29</td></tr>
      <tr><td class="px-4 py-2">Business</td><td class="px-4 py-2">50</td><td class="px-4 py-2 text-right tabular-nums">$99</td></tr>
    </tbody>
  </table>
</div>
```

- **`overflow-x-auto` on a box around it:** on a phone, the table scrolls and the page doesn't.
- **`divide-y` on the `<tbody>`:** a line between the rows.
- **`text-right tabular-nums`:** the digits of the prices line up.

The rest of this page is what only tables have.

> [!NOTE]
> React Native has no `<table>`. Use rows: a `View` with `flex-row` for each.

## A line around every cell {#border-collapse}

`border-collapse` joins the borders of two neighbors into one line:

```preview mark="border-collapse border-separate border-spacing-2"
<div class="flex flex-wrap items-start gap-8 text-sm text-gray-12 dark:text-white">
  <table class="border-collapse">
    <tr><td class="border border-gray-6 px-4 py-2">A</td><td class="border border-gray-6 px-4 py-2">B</td></tr>
    <tr><td class="border border-gray-6 px-4 py-2">C</td><td class="border border-gray-6 px-4 py-2">D</td></tr>
  </table>
  <table class="border-separate border-spacing-2">
    <tr><td class="border border-gray-6 px-4 py-2">A</td><td class="border border-gray-6 px-4 py-2">B</td></tr>
    <tr><td class="border border-gray-6 px-4 py-2">C</td><td class="border border-gray-6 px-4 py-2">D</td></tr>
  </table>
</div>
```

`border-separate` keeps them apart, and `border-spacing-*` sets the gap.

::classes border-collapse border-separate border-spacing-0 border-spacing-1 border-spacing-2 border-spacing-4 border-spacing-x-4 border-spacing-y-1

## How wide the columns are {#table-layout}

`table-auto`, the default, looks at the content. `table-fixed` uses the widths on the first row and shares the rest evenly, so columns don't move when the content changes. Then a long cell can be cut with [`truncate`](/text-wrapping#truncate):

```preview mark="table-fixed w-1/2 truncate"
<table class="w-full table-fixed text-left text-sm text-gray-12 dark:text-white">
  <tr><th class="w-1/2 py-2">File</th><th class="py-2">Size</th><th class="py-2">Kind</th></tr>
  <tr><td class="truncate py-2 pr-4">Quarterly report, final version 3.pdf</td><td class="py-2">2.4 MB</td><td class="py-2">PDF</td></tr>
</table>
```

::classes table-auto table-fixed

## Its title {#caption-side}

A `<caption>` sits above the table. `caption-bottom` puts it below.

::classes caption-top caption-bottom
