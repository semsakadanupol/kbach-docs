---
title: Grid
description: Line boxes up in rows and columns at once, with columns that can fit the screen by themselves.
---

```preview mark="grid grid-cols-3 gap-3"
<div class="grid grid-cols-3 gap-3 text-center text-sm font-semibold text-white">
  <div class="rounded-lg bg-sky-8 py-4">1</div>
  <div class="rounded-lg bg-sky-8 py-4">2</div>
  <div class="rounded-lg bg-sky-8 py-4">3</div>
  <div class="rounded-lg bg-sky-8 py-4">4</div>
  <div class="rounded-lg bg-sky-8 py-4">5</div>
</div>
```

`grid grid-cols-3` on the parent makes three equal columns. The children fill them in order, and the grid adds rows as it needs them.

Use it for cards, galleries and forms. For things in a single line, use [flexbox](/flexbox).

> [!NOTE]
> Grid is web only. In a phone app, use `flex-row flex-wrap`.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Equal columns | `grid grid-cols-3` |
| As many columns as fit | `grid grid-cols-fit-64` |
| A fixed column beside a wide one | `grid grid-cols-[200px_1fr]` |
| One box two columns wide | `col-span-2` |
| One box across the whole grid | `col-span-full` |
| A header, a page and a footer | `grid grid-rows-[auto_1fr_auto]` |
| Something in the middle, both ways | `grid place-items-center` |

## Columns {#columns}

Give a number for equal columns, and change it with the screen: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`.

For different sizes, list them in brackets with `_` between them. `1fr` is one share of the space that's left:

```preview mark="grid-cols-[6rem_1fr]"
<div class="grid grid-cols-[6rem_1fr] gap-3 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-gray-8 py-4">6rem</div>
  <div class="rounded-lg bg-sky-8 py-4">1fr</div>
</div>
```

::classes grid-cols-1 grid-cols-2 grid-cols-3 grid-cols-4 grid-cols-6 grid-cols-12 grid-cols-none grid-cols-subgrid grid-cols-[200px_1fr]

### As many as fit {#fit}

Often the number doesn't matter, only that no column gets too narrow. `grid-cols-fit-32` makes as many as there's room for, each at least 128px, and shares out the rest. It needs no breakpoints:

```preview mark="grid-cols-fit-32"
<div class="grid grid-cols-fit-32 gap-3 text-center text-sm font-semibold text-white">
  <div class="rounded-lg bg-sky-8 py-4">1</div>
  <div class="rounded-lg bg-sky-8 py-4">2</div>
  <div class="rounded-lg bg-sky-8 py-4">3</div>
  <div class="rounded-lg bg-sky-8 py-4">4</div>
  <div class="rounded-lg bg-sky-8 py-4">5</div>
</div>
```

- **At most four:** `grid-cols-fit-32/4`.
- **Keep the empty columns:** `grid-cols-fill-32`. Two cards then stay card-sized and don't stretch over the row.
- **The least width** can be a number, a [named size](/sizing#values) or your own in brackets.

::classes grid-cols-fit-32 grid-cols-fit-64 grid-cols-fit-64/4 grid-cols-fit-xs grid-cols-fit-[18rem] grid-cols-fill-40 grid-cols-fill-64 grid-rows-fit-20

## Make a box bigger {#span}

`col-span-2` is two columns wide, and `row-span-2` two rows tall:

```preview mark="col-span-2 row-span-2 col-span-full"
<div class="grid grid-cols-3 gap-3 text-center text-sm font-semibold text-white">
  <div class="col-span-2 row-span-2 grid place-items-center rounded-lg bg-sky-8">2 × 2</div>
  <div class="rounded-lg bg-gray-8 py-4">1</div>
  <div class="rounded-lg bg-gray-8 py-4">1</div>
  <div class="col-span-full rounded-lg bg-sky-8 py-4">full</div>
</div>
```

::classes col-span-1 col-span-2 col-span-3 col-span-full col-auto row-span-1 row-span-2 row-span-full row-auto

### Put it in an exact place {#lines}

Count the **lines** between the columns, from 1 at the left. Four columns have lines 1 to 5, so `col-start-2 col-end-5` covers columns 2, 3 and 4:

```preview mark="col-start-2 col-end-5"
<div class="grid grid-cols-4 gap-3 text-center text-sm font-semibold text-white">
  <div class="rounded-lg bg-gray-8 py-4">1</div>
  <div class="rounded-lg bg-gray-8 py-4">2</div>
  <div class="rounded-lg bg-gray-8 py-4">3</div>
  <div class="rounded-lg bg-gray-8 py-4">4</div>
  <div class="col-start-2 col-end-5 rounded-lg bg-sky-8 py-4">2 to 5</div>
</div>
```

::classes col-start-1 col-start-2 col-end-3 col-end-4 row-start-1 row-start-2 row-end-3

## Rows {#rows}

Most grids need no rows of their own. Set them for a page like this one, where the header and footer fit and the middle fills:

```preview mark="grid-rows-[auto_1fr_auto]"
<div class="grid h-48 grid-rows-[auto_1fr_auto] gap-2 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-gray-8 py-2">Header</div>
  <div class="grid place-items-center rounded-lg bg-sky-8">Page</div>
  <div class="rounded-lg bg-gray-8 py-2">Footer</div>
</div>
```

::classes grid-rows-1 grid-rows-2 grid-rows-3 grid-rows-6 grid-rows-none grid-rows-subgrid grid-rows-[auto_1fr_auto]

### Rows the grid adds {#auto-sizes}

`auto-rows-fr` makes them all as tall as the tallest one. `auto-cols-*` is the same for columns.

::classes auto-rows-auto auto-rows-min auto-rows-max auto-rows-fr auto-cols-auto auto-cols-min auto-cols-max auto-cols-fr

## Line them up {#align}

A child stretches to fill its cell. `place-items-*` changes that both ways at once:

```preview mark="place-items-center"
<div class="grid h-28 grid-cols-2 place-items-center rounded-lg bg-gray-2 text-sm font-medium text-white dark:bg-gray-9">
  <div class="rounded-lg bg-sky-8 px-4 py-2">center</div>
  <div class="rounded-lg bg-sky-8 px-4 py-2">center</div>
</div>
```

| Class | Moves |
| :-- | :-- |
| `justify-items-*` | Every child, left to right in its cell |
| `items-*` | Every child, top to bottom in its cell |
| `place-items-*` | Both |
| `justify-self-*`, `self-*`, `place-self-*` | The same, for one child |
| `place-content-*` | The whole grid, in a parent bigger than it |

::classes place-items-start place-items-center place-items-stretch place-self-auto place-self-center place-self-end place-content-center place-content-start place-content-between place-content-stretch justify-items-start justify-items-center justify-items-end justify-items-stretch justify-items-normal justify-self-auto justify-self-start justify-self-center justify-self-end justify-self-stretch

## The order they fill in {#flow}

`grid-flow-row` is the default: across, then down. `grid-flow-col` goes down, then across. `dense` lets a small box fill a hole that a big one left, so the order on screen can differ from the HTML.

::classes grid-flow-row grid-flow-col grid-flow-dense grid-flow-row-dense grid-flow-col-dense

## Example: a photo gallery {#putting-it-together}

As many columns as fit, with one big picture:

```preview mark="grid-cols-fit-24 col-span-2 row-span-2"
<div class="grid grid-cols-fit-24 gap-2">
  <div class="col-span-2 row-span-2 rounded-xl bg-indigo-6"></div>
  <div class="aspect-square rounded-xl bg-sky-6"></div>
  <div class="aspect-square rounded-xl bg-teal-6"></div>
  <div class="aspect-square rounded-xl bg-amber-6"></div>
  <div class="aspect-square rounded-xl bg-rose-6"></div>
</div>
```
