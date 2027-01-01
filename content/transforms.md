---
title: Transforms
description: Move, turn, grow or flip a box without moving anything around it.
---

```preview mark="hover:-translate-y-1 active:scale-95 group-hover:translate-x-1"
<button class="group inline-flex items-center gap-2 rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white shadow-md transition hover:-translate-y-1 active:scale-95" type="button">
  Point at me
  <kb-icon name="arrow-right" class="size-5 transition group-hover:translate-x-1"></kb-icon>
</button>
```

The button rises 4px, and shrinks a little while it's pressed. The page around it doesn't move: a transform changes only how a box is drawn. [`transition`](/transitions-animation) makes the change smooth.

## Find the class you need {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Lift a card on hover | `transition hover:-translate-y-1` |
| Press a button in | `active:scale-95` |
| Turn an arrow over | `rotate-180` |
| Flip a picture like a mirror | `-scale-x-100` |
| Center an `absolute` box | `top-1/2 left-1/2 -translate-1/2` |

You can put several on one box, in any order.

## The four transforms {#kinds}

The light square is where each box would be:

```preview mark="translate-x-4 rotate-12 scale-75 skew-x-12"
<div class="flex flex-wrap gap-10 pr-4 text-xs font-medium text-white">
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="grid size-20 translate-x-4 place-items-center rounded-xl bg-sky-8">translate</div></div>
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="grid size-20 rotate-12 place-items-center rounded-xl bg-sky-8">rotate</div></div>
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="grid size-20 scale-75 place-items-center rounded-xl bg-sky-8">scale</div></div>
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="grid size-20 skew-x-12 place-items-center rounded-xl bg-sky-8">skew</div></div>
</div>
```

### Move {#translate}

A number is on the [spacing scale](/spacing#scale). A fraction is part of the box's **own** size, so `-translate-y-1/2` moves it up by half its height.

::classes translate-x-0 translate-x-4 translate-x-1/2 translate-x-full -translate-x-1/2 translate-y-2 -translate-y-full translate-z-8 translate-full translate-none translate-[10px]

### Turn {#rotate}

In degrees, clockwise. A minus turns it the other way.

::classes rotate-0 rotate-1 rotate-3 rotate-6 rotate-12 rotate-45 rotate-90 rotate-180 -rotate-12 rotate-[17deg]

### Grow or shrink {#scale}

In percent of its size: `scale-105` is a little bigger. That's enough for a hover.

::classes scale-0 scale-50 scale-75 scale-90 scale-95 scale-100 scale-105 scale-110 scale-125 scale-150 scale-x-50 scale-y-125 -scale-x-100

### Slant {#skew}

::classes skew-0 skew-3 skew-6 skew-12 skew-x-12 skew-y-3 -skew-x-6

## The point it turns around {#transform-origin}

It's the middle, until you move it. A door turns on its side, and a menu grows from its top:

```preview mark="origin-top-left origin-bottom"
<div class="flex flex-wrap gap-12 p-2">
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="size-20 rotate-12 rounded-xl bg-sky-8"></div></div>
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="size-20 origin-top-left rotate-12 rounded-xl bg-sky-8"></div></div>
  <div class="size-20 rounded-xl bg-gray-3 dark:bg-gray-8"><div class="size-20 origin-bottom scale-75 rounded-xl bg-sky-8"></div></div>
</div>
```

::classes origin-center origin-top origin-top-right origin-right origin-bottom-right origin-bottom origin-bottom-left origin-left origin-top-left origin-[33%_75%]

## In 3D {#perspective-and-3d}

`rotate-x-*` and `rotate-y-*` tip a box away from you. `perspective-*` on the **parent** says how near you are. Without it, the box only looks narrower:

```preview mark="perspective-near perspective-distant rotate-y-45"
<div class="flex flex-wrap gap-12 p-2 text-xs font-medium text-white">
  <div class="perspective-near"><div class="grid size-24 rotate-y-45 place-items-center rounded-xl bg-sky-8">near</div></div>
  <div class="perspective-distant"><div class="grid size-24 rotate-y-45 place-items-center rounded-xl bg-sky-8">distant</div></div>
</div>
```

For a card with a front and a back, put `transform-3d` on the card and `backface-hidden` on each side.

::classes rotate-x-50 rotate-y-25 rotate-z-45 scale-z-50 perspective-dramatic perspective-near perspective-normal perspective-midrange perspective-distant perspective-none perspective-origin-center perspective-origin-top-left transform-flat transform-3d backface-visible backface-hidden

## Part of a drawing {#transform-box}

Inside an `<svg>`, a shape turns around the corner of the whole drawing, and flies away. `transform-fill` makes it turn around itself:

```preview mark="transform-fill origin-center"
<svg viewBox="0 0 120 60" class="w-60 text-sky-8" role="img" aria-label="Two squares, one turning in its place">
  <rect x="15" y="15" width="30" height="30" rx="4" class="fill-current opacity-40"></rect>
  <rect x="75" y="15" width="30" height="30" rx="4" class="origin-center fill-current transform-fill motion-safe:animate-spin"></rect>
</svg>
```

::classes transform-fill transform-view transform-stroke transform-content transform-border

## Take it off {#none}

`transform-none` removes them all: `rotate-3 md:transform-none`. `transform-gpu` can help an animation that stutters.

::classes transform-none transform-gpu transform-cpu

## On React Native {#react-native}

`translate`, `rotate`, `scale` and `skew` work. The tables mark what doesn't.
