---
title: Spacing
description: Space inside a box, outside it, and between its children, all in steps of 4px.
---

```preview mark="p-6 mt-1 mt-6 px-4 py-2"
<div class="max-w-xs rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <p class="text-lg font-bold text-gray-12 dark:text-white">Pro plan</p>
  <p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Unlimited projects</p>
  <button class="mt-6 rounded-lg bg-indigo-7 px-4 py-2 text-sm font-semibold text-white" type="button">Upgrade</button>
</div>
```

- **Padding**, `p-6`, is space **inside**: the card's text stays 24px from its edge.
- **Margin**, `mt-6`, is space **outside**: the button keeps 24px from the text above.

Parts that belong together sit closer (`mt-1`) than parts that don't (`mt-6`).

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Space inside a box | `p-4` |
| A comfortable button | `px-4 py-2` |
| Space above a box | `mt-4` |
| Space between the children of a flex or grid | [`gap-4`](/flexbox#gap) |
| Space between plain stacked boxes | `space-y-4` |
| A box in the middle | `mx-auto` and a width |
| A box that overlaps the one before | `-mt-4` |

## The numbers {#scale}

One step is 4px, so multiply by 4: `p-4` is 16px. Every number works, and the same scale sizes margins, gaps, widths and positions.

| Number | Size | Number | Size |
| :-- | :-- | :-- | :-- |
| `px` | 1px | `4` | 16px |
| `0.5` | 2px | `6` | 24px |
| `1` | 4px | `8` | 32px |
| `2` | 8px | `12` | 48px |

- **Your own size:** in brackets, `p-[5px]`.
- **Another step for the whole project:** [Your sizes](/spacing-scale).
- **Space that grows with the screen,** or stays clear of a phone's notch: [Fluid sizes](/fluid-sizes).

## Which side {#sides}

A letter after `p` or `m` says where the space goes:

| Letter | Sides |
| :-- | :-- |
| none | All four |
| `x` | Left and right |
| `y` | Top and bottom |
| `t` `r` `b` `l` | Top, right, bottom or left |
| `s` `e` | The start and the end of a line. They swap in right-to-left languages |
| `bs` `be` | The start and the end of a block: the top and the bottom, until the text itself [runs top to bottom](/sizing#inline-and-block-size) |

## Padding {#padding}

The light part is the padding:

```preview mark="p-2 p-6 px-8 py-2 pt-8"
<div class="flex flex-wrap items-start gap-4 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-3 p-2"><div class="rounded bg-sky-8 px-2 py-1">p-2</div></div>
  <div class="rounded-lg bg-sky-3 p-6"><div class="rounded bg-sky-8 px-2 py-1">p-6</div></div>
  <div class="rounded-lg bg-sky-3 px-8 py-2"><div class="rounded bg-sky-8 px-2 py-1">px-8 py-2</div></div>
  <div class="rounded-lg bg-sky-3 pt-8"><div class="rounded bg-sky-8 px-2 py-1">pt-8</div></div>
</div>
```

A button looks right with about twice as much at the sides as above and below: `px-4 py-2`, `px-6 py-3`.

::classes p-0 p-px p-0.5 p-1 p-1.5 p-2 p-3 p-4 p-6 p-8 p-12 p-16 p-24 px-4 py-2 pt-4 pr-4 pb-4 pl-4 ps-4 pe-4 pbs-4 pbe-4 p-[5px]

## Margin {#margin}

```preview mark="mx-auto ml-12 -mt-2"
<div class="space-y-3 rounded-lg bg-gray-2 p-3 text-center text-sm font-medium text-white dark:bg-gray-9">
  <div class="mx-auto w-40 rounded-lg bg-sky-8 py-2">mx-auto</div>
  <div class="ml-12 w-40 rounded-lg bg-sky-8 py-2">ml-12</div>
  <div class="relative -mt-2 ml-24 w-40 rounded-lg bg-gray-8 py-2">-mt-2</div>
</div>
```

- `mx-auto` shares the free space between both sides, so a box with a width sits in the middle.
- A minus in front pulls the box the other way, over its neighbor.

::classes m-0 m-px m-1 m-2 m-4 m-8 m-auto mx-auto my-4 mt-8 mr-2 mb-4 ml-2 ms-2 me-2 mbs-2 mbe-2 -mt-4 -mx-2 m-[3px]

### Padding or margin? {#padding-or-margin}

Should the space have the box's background, and be part of what you click? Then it's padding. Margin is always see-through.

## Between children {#space-between}

In a flex or grid parent, use [`gap-*`](/flexbox#gap). In a plain parent, `space-y-*` puts the same space between its children, with none before the first or after the last:

```preview mark="space-y-2"
<div class="space-y-2 text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-8 px-4 py-2">One</div>
  <div class="rounded-lg bg-sky-8 px-4 py-2">Two</div>
  <div class="rounded-lg bg-sky-8 px-4 py-2">Three</div>
</div>
```

`-space-x-3` makes them overlap, for a row of avatars:

```preview mark="-space-x-3"
<div class="flex -space-x-3 text-sm font-semibold text-white">
  <div class="grid size-12 place-items-center rounded-full bg-sky-8 ring-4 ring-white dark:ring-gray-10">A</div>
  <div class="grid size-12 place-items-center rounded-full bg-indigo-7 ring-4 ring-white dark:ring-gray-10">B</div>
  <div class="grid size-12 place-items-center rounded-full bg-gray-8 ring-4 ring-white dark:ring-gray-10">+9</div>
</div>
```

::classes space-x-0 space-x-2 space-x-4 space-x-8 space-y-0 space-y-2 space-y-4 space-y-8 -space-x-2 space-x-reverse space-y-reverse
