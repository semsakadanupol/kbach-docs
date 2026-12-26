---
title: Flexbox & Grid
description: Direction, wrapping, grow and shrink, grid columns and rows, gap, and every justify, align and place utility for laying children out.
---

Most layouts come down to one question: how do I put these boxes next to each other? Flexbox and grid are the two answers. You put `flex` or `grid` on a **parent**, and the classes on this page then arrange its **children**.

```html
<div class="flex gap-4">
  <div>One</div>
  <div>Two</div>
  <div>Three</div>
</div>
```

Read it as: put the three children in a row, with 16px between them. That's flexbox in one line.

## Flex or grid? {#flex-or-grid}

- **Flex** lines children up **in one direction**, a row or a column, and lets each one be as wide as its content. Use it for a nav bar, a row of buttons, an icon next to a label, or a list of tags.
- **Grid** puts children into **rows and columns at once**, with every column lined up. Use it for a gallery, a set of cards or a form with labels down one side.

If you're not sure, start with flex. When you find yourself wishing the boxes in different rows lined up, switch to grid.

On React Native there's only flex, and a `View` is a column by default, so write `flex-row` for a row. Grid classes are marked **Web only** in the tables below.

## I want to… {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Put boxes in a row | `flex` on the parent |
| Stack boxes in a column | `flex flex-col` |
| Center something, both ways | `flex items-center justify-center`, or `grid place-items-center` |
| Push one item to the far end | `justify-between` on the parent, or `ml-auto` on the item |
| Make one item take the space that's left | `flex-1` on that item |
| A grid of cards that's 1 column on a phone, 3 on a laptop | `grid grid-cols-1 gap-4 md:grid-cols-3` |
| Space between the children | `gap-4` |

## Flex direction

Which way the children run. `flex-row`, the default on the web, runs them left to right. `flex-col` stacks them top to bottom. `-reverse` flips the order, so the last child comes first.

::classes flex-row flex-row-reverse flex-col flex-col-reverse

```preview
<div class="grid gap-4 sm:grid-cols-2">
  <div class="flex flex-row gap-2 rounded-xl bg-gray-1 p-3 dark:bg-gray-9">
    <div class="grid size-12 place-items-center rounded-lg bg-sky-6 font-semibold text-white">1</div>
    <div class="grid size-12 place-items-center rounded-lg bg-sky-6 font-semibold text-white">2</div>
    <div class="grid size-12 place-items-center rounded-lg bg-sky-6 font-semibold text-white">3</div>
  </div>
  <div class="flex flex-row-reverse gap-2 rounded-xl bg-gray-1 p-3 dark:bg-gray-9">
    <div class="grid size-12 place-items-center rounded-lg bg-violet-6 font-semibold text-white">1</div>
    <div class="grid size-12 place-items-center rounded-lg bg-violet-6 font-semibold text-white">2</div>
    <div class="grid size-12 place-items-center rounded-lg bg-violet-6 font-semibold text-white">3</div>
  </div>
</div>
```

A common pattern is a column on a phone and a row on a wider screen: `flex flex-col md:flex-row`.

## Flex wrap

By default, flex keeps every child on **one line**, squeezing them if it has to. `flex-wrap` lets them move onto a new line when they run out of room, which is what you want for a list of tags or buttons. This box is only `max-w-sm` wide, so the tags that don't fit move to the next line:

::classes flex-wrap flex-nowrap flex-wrap-reverse

```preview
<div class="flex max-w-sm flex-wrap gap-2">
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">React</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">React Native</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">Expo</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">Next.js</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">Vite</span>
  <span class="rounded-full bg-sky-2 px-3 py-1 text-sm font-medium text-sky-10 dark:(bg-sky-10 text-sky-2)">Plain HTML</span>
</div>
```

## Flex, grow and shrink

These go on a **child**, and say how it shares the row's space with the others:

| Class | The child… |
| :-- | :-- |
| `flex-1` | grows to fill the space that's left, sharing it equally with other `flex-1` children |
| `flex-none` | keeps its own size: it neither grows nor shrinks |
| `flex-auto` | grows and shrinks, starting from its content's size |
| `grow` / `grow-0` | may grow / may not grow |
| `shrink` / `shrink-0` | may shrink / may not shrink |

The one you'll use most is `flex-1`: a search field that fills the bar next to a fixed-size button. The next most useful is `shrink-0`, on an icon or avatar that must never get squashed when the text beside it is long.

::classes flex-1 flex-auto flex-initial flex-none grow grow-0 shrink shrink-0

```preview
<div class="space-y-2 text-sm font-medium text-white">
  <div class="flex gap-2">
    <div class="flex-none rounded-lg bg-gray-7 px-4 py-2">flex-none</div>
    <div class="flex-1 rounded-lg bg-sky-6 px-4 py-2">flex-1</div>
    <div class="flex-1 rounded-lg bg-sky-6 px-4 py-2">flex-1</div>
  </div>
  <div class="flex gap-2">
    <div class="flex-none rounded-lg bg-gray-7 px-4 py-2">flex-none</div>
    <div class="grow rounded-lg bg-violet-6 px-4 py-2">grow</div>
    <div class="flex-none rounded-lg bg-gray-7 px-4 py-2">flex-none</div>
  </div>
</div>
```

In the first row, the two `flex-1` boxes split the space that's left evenly. In the second, the `grow` box takes all of it.

## Flex basis

A child's starting size, before it grows or shrinks. It takes the spacing scale (`basis-64` is 256px), a fraction (`basis-1/2`), `full`, or a container size like `basis-xs`. `basis-1/3` on three children gives three equal columns, without grid.

::classes basis-0 basis-4 basis-64 basis-1/2 basis-1/3 basis-full basis-auto basis-3xs basis-xs basis-[12rem]

## Order

Moves a child earlier or later **on screen** without changing the HTML. `order-first` puts it at the start, `order-last` at the end. People using a screen reader or the Tab key still go through the HTML order, so use it for small visual changes, not to rearrange a whole page.

::classes order-1 order-2 order-first order-last order-none -order-1

```preview
<div class="flex gap-2 text-sm font-semibold text-white">
  <div class="grid size-12 place-items-center rounded-lg bg-sky-6">1</div>
  <div class="order-last grid size-12 place-items-center rounded-lg bg-rose-6">2</div>
  <div class="grid size-12 place-items-center rounded-lg bg-sky-6">3</div>
  <div class="order-first grid size-12 place-items-center rounded-lg bg-amber-6">4</div>
</div>
```

The HTML is 1, 2, 3, 4. `order-first` on 4 and `order-last` on 2 show them as 4, 1, 3, 2.

## Grid template columns

How many columns a grid has. `grid-cols-3` makes three equal columns, and the children fill them in order, starting a new row every three. You don't say how many rows: the grid adds them as it needs.

For columns of different sizes, write them in brackets, with `_` between them: `grid-cols-[200px_1fr]` is a 200px column and a column that takes the rest (`1fr` means "one share of the space left").

::classes grid-cols-1 grid-cols-2 grid-cols-3 grid-cols-4 grid-cols-6 grid-cols-12 grid-cols-none grid-cols-subgrid grid-cols-[200px_1fr]

```preview
<div class="grid grid-cols-3 gap-3 text-sm font-semibold text-white">
  <div class="rounded-lg bg-sky-6 py-4 text-center">1</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">2</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">3</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">4</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">5</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">6</div>
</div>
```

Grids are where breakpoints shine: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` is one column on a phone, two on a tablet and four on a laptop.

### As many columns as fit {#fit}

Often you don't care how many columns there are, only that none gets too narrow. `grid-cols-fit-32` makes as many columns as fit, each at least 32 steps (128px) wide, and shares out what's left. No breakpoints:

```preview
<div class="grid grid-cols-fit-32 gap-3 text-sm font-semibold text-white">
  <div class="rounded-lg bg-violet-6 py-4 text-center">1</div>
  <div class="rounded-lg bg-violet-6 py-4 text-center">2</div>
  <div class="rounded-lg bg-violet-6 py-4 text-center">3</div>
  <div class="rounded-lg bg-violet-6 py-4 text-center">4</div>
  <div class="rounded-lg bg-violet-6 py-4 text-center">5</div>
</div>
```

- **At most four:** `grid-cols-fit-32/4`, for a very wide screen.
- **`fill` in place of `fit`** keeps the empty columns, so two cards stay card-sized instead of stretching over the whole row.
- The least width is a number from the spacing scale, a [named size](/sizing) (`grid-cols-fit-xs`) or in brackets. In a box narrower than that there's one column, and nothing sticks out.

These are web only, like the rest of grid.

::classes grid-cols-fit-32 grid-cols-fit-64 grid-cols-fit-64/4 grid-cols-fit-xs grid-cols-fit-[18rem] grid-cols-fill-40 grid-cols-fill-64 grid-rows-fit-20

## Grid column span, start and end

By default each child takes one cell. `col-span-2` makes a child two columns wide, and `col-span-full` makes it the full width of the grid.

To place a child exactly, count the **lines** between columns, starting from 1 at the left edge. In a 4-column grid the lines are numbered 1 to 5. `col-start-2 col-end-5` starts at line 2 and ends at line 5, so it covers columns 2, 3 and 4.

::classes col-span-1 col-span-2 col-span-3 col-span-full col-start-1 col-start-2 col-end-3 col-end-4 col-auto

```preview
<div class="grid grid-cols-4 gap-3 text-sm font-semibold text-white">
  <div class="col-span-2 rounded-lg bg-violet-6 py-4 text-center">col-span-2</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">1</div>
  <div class="rounded-lg bg-sky-6 py-4 text-center">1</div>
  <div class="col-start-2 col-end-5 rounded-lg bg-pink-6 py-4 text-center">col-start-2 col-end-5</div>
  <div class="col-span-full rounded-lg bg-amber-6 py-4 text-center">col-span-full</div>
</div>
```

## Grid template rows

Most grids only set columns and let the rows come by themselves. Set rows when you need a fixed number, or when the grid fills column by column (`grid-flow-col`, below). `grid-rows-[auto_1fr_auto]` is the classic page: a header and a footer as tall as their content, and the middle taking the rest.

::classes grid-rows-1 grid-rows-2 grid-rows-3 grid-rows-6 grid-rows-none grid-rows-subgrid grid-rows-[auto_1fr_auto]

## Grid row span, start and end

The same as column span, but downwards: `row-span-2` makes a child two rows tall.

::classes row-span-1 row-span-2 row-span-full row-start-1 row-start-2 row-end-3 row-auto

```preview
<div class="grid grid-flow-col grid-rows-3 gap-3 text-sm font-semibold text-white">
  <div class="row-span-3 grid place-items-center rounded-lg bg-violet-6 p-4">row-span-3</div>
  <div class="col-span-2 rounded-lg bg-sky-6 p-4 text-center">col-span-2</div>
  <div class="col-span-2 row-span-2 grid place-items-center rounded-lg bg-pink-6 p-4">col-span-2 row-span-2</div>
</div>
```

## Grid auto flow

Which way the grid fills in children that you didn't place yourself. `grid-flow-row`, the default, fills a row and then starts the next. `grid-flow-col` fills a column and then starts the next. Adding `dense` lets a small child fill a gap that a big one left behind.

::classes grid-flow-row grid-flow-col grid-flow-dense grid-flow-row-dense grid-flow-col-dense

## Grid auto columns and rows

The size of the rows (or columns) the grid adds by itself, beyond the ones you set. `auto-rows-fr` makes every added row the same height.

::classes auto-cols-auto auto-cols-min auto-cols-max auto-cols-fr auto-rows-auto auto-rows-min auto-rows-max auto-rows-fr

## Gap

The space **between** children, in flex and grid alike. It never adds space around the outside, only between, so it's the cleanest way to space a row of buttons or a grid of cards. `gap-x-*` sets the space between columns, and `gap-y-*` between rows.

::classes gap-0 gap-1 gap-2 gap-4 gap-8 gap-x-4 gap-y-2 gap-[10px]

```preview
<div class="grid grid-cols-3 gap-x-8 gap-y-3 text-sm font-semibold text-white">
  <div class="rounded-lg bg-sky-6 py-3 text-center">1</div>
  <div class="rounded-lg bg-sky-6 py-3 text-center">2</div>
  <div class="rounded-lg bg-sky-6 py-3 text-center">3</div>
  <div class="rounded-lg bg-sky-6 py-3 text-center">4</div>
  <div class="rounded-lg bg-sky-6 py-3 text-center">5</div>
  <div class="rounded-lg bg-sky-6 py-3 text-center">6</div>
</div>
```

## Lining things up: justify and align {#lining-up}

The next sections all answer "where do the children sit?". There are two directions to think about:

- **justify** works **along** the way the children run. In a row, that's left to right.
- **align** (the `items-*` and `self-*` classes) works **across** it. In a row, that's top to bottom.

In a column (`flex-col`) the two swap: `justify-*` is then top to bottom and `items-*` left to right. If a class seems to do the wrong thing, check which direction your flex runs.

## Justify content

Where the children sit **along** the row, and what happens to the spare space:

| Class | The children… |
| :-- | :-- |
| `justify-start` | sit at the start (the default) |
| `justify-center` | sit in the middle |
| `justify-end` | sit at the end |
| `justify-between` | spread out: the first at the start, the last at the end, the rest evenly between |
| `justify-around` / `justify-evenly` | spread out with space around each one too |

::classes justify-start justify-end justify-center justify-between justify-around justify-evenly justify-stretch justify-normal

```preview
<div class="space-y-3 text-sm font-semibold text-white">
  <div class="flex justify-start gap-2 rounded-xl bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-lg bg-sky-6 px-4 py-2">01</div><div class="rounded-lg bg-sky-6 px-4 py-2">02</div><div class="rounded-lg bg-sky-6 px-4 py-2">03</div></div>
  <div class="flex justify-center gap-2 rounded-xl bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-lg bg-violet-6 px-4 py-2">01</div><div class="rounded-lg bg-violet-6 px-4 py-2">02</div><div class="rounded-lg bg-violet-6 px-4 py-2">03</div></div>
  <div class="flex justify-between rounded-xl bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-lg bg-pink-6 px-4 py-2">01</div><div class="rounded-lg bg-pink-6 px-4 py-2">02</div><div class="rounded-lg bg-pink-6 px-4 py-2">03</div></div>
  <div class="flex justify-evenly rounded-xl bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-lg bg-amber-6 px-4 py-2">01</div><div class="rounded-lg bg-amber-6 px-4 py-2">02</div><div class="rounded-lg bg-amber-6 px-4 py-2">03</div></div>
</div>
```

From the top: `justify-start`, `justify-center`, `justify-between` and `justify-evenly`. `justify-between` is the one for a nav bar: a logo on the left, links on the right.

## Justify items and self

For grids: where each item sits **inside its own cell**, left to right. By default it stretches to fill the cell. `justify-items-*` sets it for every item, and `justify-self-*` for one.

::classes justify-items-start justify-items-end justify-items-center justify-items-stretch justify-items-normal justify-self-auto justify-self-start justify-self-center justify-self-end justify-self-stretch

## Align content

Only matters when the children **wrap onto several lines** (`flex-wrap`) and the parent is taller than they need: it decides where those lines sit, and how the spare height is shared between them.

::classes content-normal content-start content-center content-end content-between content-around content-evenly content-stretch

## Align items and self

Where the children sit **across** the row: in a row, from top to bottom.

| Class | The children… |
| :-- | :-- |
| `items-stretch` | stretch to the row's full height (the default) |
| `items-center` | sit in the middle |
| `items-start` / `items-end` | sit at the top / bottom |
| `items-baseline` | line up the bottoms of their text, even when the text sizes differ |

`items-center` is the one you'll use most: an icon and a label of different heights, lined up through the middle. `self-*` goes on one child, to sit differently from the rest.

::classes items-start items-end items-center items-baseline items-stretch self-auto self-start self-center self-end self-stretch self-baseline

```preview
<div class="flex h-32 items-center gap-2 rounded-xl bg-gray-1 p-2 text-sm font-semibold text-white dark:bg-gray-9">
  <div class="rounded-lg bg-sky-6 px-4 py-2">center</div>
  <div class="self-start rounded-lg bg-violet-6 px-4 py-2">self-start</div>
  <div class="self-end rounded-lg bg-pink-6 px-4 py-2">self-end</div>
  <div class="self-stretch rounded-lg bg-amber-6 px-4 py-2">self-stretch</div>
</div>
```

## Place content, items and self

`place-*` is a shortcut that sets the align and the justify version at once. Its best-known use is centering: `grid place-items-center` puts every child in the middle of its cell, both ways, in two classes.

::classes place-content-center place-content-start place-content-between place-content-stretch place-items-start place-items-center place-items-stretch place-self-auto place-self-center place-self-end

```preview
<div class="grid h-36 place-items-center rounded-xl bg-gray-1 dark:bg-gray-9">
  <div class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-semibold text-white">place-items-center</div>
</div>
```

## Putting it together {#putting-it-together}

A nav bar with flex, and a grid of cards under it:

```preview
<div class="space-y-4">
  <nav class="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <span class="font-bold text-gray-12 dark:text-white">Kbach</span>
    <div class="flex items-center gap-4 text-sm text-gray-8 dark:text-gray-3">
      <a href="#putting-it-together">Docs</a>
      <a href="#putting-it-together">Blog</a>
      <button class="rounded-lg bg-indigo-6 px-3 py-1.5 font-semibold text-white">Sign in</button>
    </div>
  </nav>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
    <div class="rounded-xl bg-sky-2 p-4 text-sm font-medium text-sky-11 dark:(bg-sky-10 text-sky-2)">One column on a phone</div>
    <div class="rounded-xl bg-violet-2 p-4 text-sm font-medium text-violet-11 dark:(bg-violet-10 text-violet-2)">three from sm up</div>
    <div class="rounded-xl bg-pink-2 p-4 text-sm font-medium text-pink-11 dark:(bg-pink-10 text-pink-2)">with gap-4 between</div>
  </div>
</div>
```

```html
<nav class="flex items-center justify-between">
  <span>Kbach</span>
  <div class="flex items-center gap-4">…</div>
</nav>
<div class="grid grid-cols-1 gap-4 sm:grid-cols-3">…</div>
```

- The nav is a `flex` row. `justify-between` sends the logo to the left and the links to the right, and `items-center` lines them up through the middle.
- The links are a flex row of their own, with `gap-4` between them. Rows inside rows are normal.
- The cards are a `grid`: one column on a phone, three from the `sm` width up, `gap-4` apart.
