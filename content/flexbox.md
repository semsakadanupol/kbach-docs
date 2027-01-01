---
title: Flexbox
description: Put boxes in a row or a column, share the space between them, and line them up.
---

```preview mark="flex flex-1 gap-3"
<div class="flex gap-3 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-gray-8 px-4 py-3">Menu</div>
  <div class="flex-1 rounded-lg bg-sky-8 px-4 py-3">Search</div>
  <div class="rounded-lg bg-gray-8 px-4 py-3">Cart</div>
</div>
```

`flex` on the parent puts its children in a row, and `gap-3` leaves 12px between them. `flex-1` on the middle one gives it the space that's left.

Use flex for things in **one line**: a toolbar, a list of tags, an icon beside its label. For columns that must line up from row to row, use [grid](/grid).

## Find the class you need {#i-want-to}

On the parent:

| I want… | Use |
| :-- | :-- |
| A row | `flex` |
| A column | `flex flex-col` |
| Space between the children | `gap-4` |
| Everything in the middle | `flex` `items-center` `justify-center` |
| One thing on each side | `flex justify-between` |
| Children that move to a new line when they don't fit | `flex flex-wrap` |

On one child:

| I want it to… | Use |
| :-- | :-- |
| Fill the space that's left | `flex-1` |
| Never get squashed | `shrink-0` |
| Sit at the far end | `ml-auto` |
| Line up differently from the others | `self-start`, `self-end` |

## Row or column {#direction}

`flex` makes a row. Add `flex-col` for a column:

```preview mark="flex flex-col"
<div class="grid grid-cols-2 gap-4 text-center text-sm font-semibold text-white">
  <div class="flex gap-2">
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">1</div>
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">2</div>
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">3</div>
  </div>
  <div class="flex flex-col gap-2">
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">1</div>
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">2</div>
    <div class="size-10 rounded-lg bg-sky-8 py-2.5">3</div>
  </div>
</div>
```

`flex flex-col md:flex-row` is a column on a phone and a row from 768px up. The `-reverse` classes start from the other end.

::classes flex inline-flex flex-row flex-col flex-row-reverse flex-col-reverse

## Space between {#gap}

`gap-*` puts space between the children and none around them. When they wrap, `gap-x-*` is the space from side to side, and `gap-y-*` the space from line to line.

::classes gap-0 gap-1 gap-2 gap-4 gap-8 gap-x-4 gap-y-2 gap-[10px]

## Fit, fill or share {#share}

These go on a child. They decide who gets the space:

```preview mark="flex-1 flex-2 flex-none"
<div class="space-y-3 text-center text-sm font-medium text-white">
  <div class="flex gap-2">
    <div class="flex-none rounded-lg bg-gray-8 px-3 py-2.5">flex-none</div>
    <div class="flex-1 rounded-lg bg-sky-8 px-3 py-2.5">flex-1</div>
  </div>
  <div class="flex gap-2">
    <div class="flex-1 rounded-lg bg-sky-8 px-3 py-2.5">flex-1</div>
    <div class="flex-1 rounded-lg bg-sky-8 px-3 py-2.5">flex-1</div>
  </div>
  <div class="flex gap-2">
    <div class="flex-1 rounded-lg bg-sky-8 px-3 py-2.5">flex-1</div>
    <div class="flex-2 rounded-lg bg-sky-8 px-3 py-2.5">flex-2</div>
  </div>
</div>
```

1. **Fit and fill:** `flex-none` keeps its own size, and `flex-1` takes the rest.
2. **Even:** the same number on each child makes them equal.
3. **Shares:** `flex-2` gets twice as much as `flex-1`.

`flex-1` ignores the size of the content when it shares the row. `grow` starts from the content's size and adds a share of what's left, so a longer label stays wider.

::classes flex-1 flex-2 flex-auto flex-initial flex-none grow grow-0 shrink shrink-0

### Stop an icon getting squashed {#shrink}

When a row is too full, its children shrink. Put `shrink-0` on an icon or an avatar:

```preview mark="shrink-0"
<div class="space-y-3 text-sm text-gray-12 dark:text-gray-2">
  <div class="flex max-w-xs items-center gap-3">
    <div class="size-10 rounded-full bg-gray-6"></div>
    <p>Without it, this long text presses the circle into an egg.</p>
  </div>
  <div class="flex max-w-xs items-center gap-3">
    <div class="size-10 shrink-0 rounded-full bg-sky-8"></div>
    <p>With it, the circle stays round, however long the text is.</p>
  </div>
</div>
```

### A starting size {#basis}

`basis-*` is a child's size before anything grows or shrinks. It takes the [same values as a width](/sizing#values).

::classes basis-0 basis-64 basis-1/2 basis-1/3 basis-full basis-auto basis-xs basis-[12rem]

## Place them along the row {#justify}

`justify-*` goes on the parent, and decides what happens to the space that's left:

```preview mark="justify-start justify-center justify-end justify-between"
<div class="space-y-2 text-center text-sm font-semibold text-white">
  <div class="flex justify-start gap-2 rounded-lg bg-gray-2 p-2 dark:bg-gray-9">
    <div class="w-10 rounded-md bg-sky-8 py-2">1</div>
    <div class="w-10 rounded-md bg-sky-8 py-2">2</div>
  </div>
  <div class="flex justify-center gap-2 rounded-lg bg-gray-2 p-2 dark:bg-gray-9">
    <div class="w-10 rounded-md bg-sky-8 py-2">1</div>
    <div class="w-10 rounded-md bg-sky-8 py-2">2</div>
  </div>
  <div class="flex justify-end gap-2 rounded-lg bg-gray-2 p-2 dark:bg-gray-9">
    <div class="w-10 rounded-md bg-sky-8 py-2">1</div>
    <div class="w-10 rounded-md bg-sky-8 py-2">2</div>
  </div>
  <div class="flex justify-between gap-2 rounded-lg bg-gray-2 p-2 dark:bg-gray-9">
    <div class="w-10 rounded-md bg-sky-8 py-2">1</div>
    <div class="w-10 rounded-md bg-sky-8 py-2">2</div>
  </div>
</div>
```

`justify-around` and `justify-evenly` leave space at the two ends as well. If a child has `flex-1` there's no space left, and `justify-*` changes nothing.

::classes justify-start justify-center justify-end justify-between justify-around justify-evenly

## Line them up across the row {#align}

`items-*` goes on the parent. `self-*` goes on one child that should be different:

```preview mark="items-center self-start self-end self-stretch"
<div class="flex h-28 items-center gap-2 rounded-lg bg-gray-2 p-2 text-center text-sm font-medium text-white dark:bg-gray-9">
  <div class="flex-1 rounded-md bg-gray-8 py-2">center</div>
  <div class="flex-1 self-start rounded-md bg-sky-8 py-2">start</div>
  <div class="flex-1 self-end rounded-md bg-sky-8 py-2">end</div>
  <div class="flex-1 self-stretch rounded-md bg-sky-8 py-2">stretch</div>
</div>
```

With no class, children stretch to the height of the row. `items-baseline` lines up the bottoms of the letters, which suits a big number beside a small unit.

::classes items-start items-center items-end items-baseline items-stretch self-auto self-start self-center self-end self-stretch self-baseline items-baseline-last items-center-safe self-center-safe

With `-safe`, like `items-center-safe`, a child that's too big starts at the edge. Without it, its beginning can end up outside the box, where nobody can scroll to it.

> [!NOTE] In a column, the two swap
> `justify-*` always follows the direction the children run. With `flex-col`, that's top to bottom, and `items-*` then moves them left and right.

## Move to a new line {#wrap}

Flex keeps everything on one line until you add `flex-wrap`:

```preview mark="flex-wrap"
<div class="flex max-w-xs flex-wrap gap-2 text-sm font-medium text-sky-11 dark:text-sky-2">
  <span class="rounded-full bg-sky-2 px-3 py-1 dark:bg-sky-10">React</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 dark:bg-sky-10">React Native</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 dark:bg-sky-10">Next.js</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 dark:bg-sky-10">Vite</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 dark:bg-sky-10">Plain HTML</span>
</div>
```

In a parent taller than its lines, `content-*` places the lines themselves.

::classes flex-wrap flex-nowrap flex-wrap-reverse content-start content-center content-end content-between content-around content-evenly content-stretch

## Change the order {#order}

`order-first` and `order-last` move a child on the screen only. The Tab key and screen readers still follow the HTML, so use them for small visual changes.

::classes order-first order-last order-1 order-2 order-none -order-1

## On React Native {#react-native}

- **Every `View` is already flex, and it's a column.** Write `flex-row` for a row.
- Children don't shrink unless you say so, so long text beside an icon needs `flex-1` or `shrink`.
- `order-*` and `inline-flex` do nothing.

## Example: a list row {#putting-it-together}

A picture that keeps its shape, text that takes the space, and a button at the end:

```preview mark="flex items-center gap-4 shrink-0 flex-1 min-w-0"
<div class="flex max-w-md items-center gap-4 rounded-2xl bg-white p-4 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <div class="size-12 shrink-0 rounded-full bg-indigo-7"></div>
  <div class="min-w-0 flex-1">
    <p class="truncate font-semibold text-gray-12 dark:text-white">Sokha Chan</p>
    <p class="truncate text-sm text-gray-7 dark:text-gray-4">Shared a folder with you this morning</p>
  </div>
  <button class="shrink-0 rounded-lg bg-indigo-7 px-4 py-2 text-sm font-semibold text-white" type="button">Open</button>
</div>
```

[`min-w-0`](/sizing#truncate) is what lets the long line end with `…` in place of pushing the button off the card.
