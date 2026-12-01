---
title: Transforms
description: Translate, rotate, scale and skew in 2D and 3D, transform origin, perspective and backface visibility.
---

A transform moves, turns, grows or slants a box **after** the page has been laid out. The space the box had stays where it was, and nothing around it moves. That makes transforms right for movement: a button that grows when you point at it, an arrow that turns when a menu opens, a card that slides in.

```html
<button class="transition hover:scale-105 active:scale-95">Save</button>
```

Read it as: when you point at the button, it grows to 105% of its size, and while you press it, it shrinks to 95%, so it feels like it gives under your finger. `transition` makes each change smooth.

You can use several transforms at once, in any order: `rotate-6 scale-110` turns **and** grows. Translate, rotate, scale and skew all work on React Native too.

## Translate

Moves a box, sideways (`translate-x-*`) or up and down (`translate-y-*`), without moving anything around it. The values:

- the spacing scale: `translate-x-4` moves 16px to the right;
- a fraction of the box's **own** size: `translate-y-1/2` moves it down by half its own height;
- a minus sign goes the other way: `-translate-y-1` moves up 4px.

A classic hover effect is a card that rises a little: `transition hover:-translate-y-1`.

::classes translate-x-0 translate-x-4 translate-x-1/2 translate-x-full -translate-x-1/2 translate-y-2 -translate-y-full translate-z-8 translate-full translate-none translate-[10px]

```preview
<div class="flex flex-wrap gap-8">
  <div class="size-20 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="size-20 translate-x-4 translate-y-4 rounded-xl bg-sky-6/80"></div></div>
  <div class="size-20 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="size-20 -translate-y-1/4 rounded-xl bg-violet-6/80"></div></div>
</div>
```

The gray squares show where each box would be without its transform.

Translate's fractions are how you center something you've placed with `absolute`. `top-1/2 left-1/2` puts its corner at the middle, then `-translate-x-1/2 -translate-y-1/2` moves it back by half its own size, so its center is at the middle. See [Position](/layout#position).

## Rotate

Turns a box by an angle, in degrees. A positive number turns clockwise, and a minus sign anticlockwise. A small turn (`rotate-1` to `rotate-3`) gives a playful, hand-placed look. `rotate-180` turns a down arrow into an up arrow.

`rotate-x-*` and `rotate-y-*` turn in 3D, tipping the box toward or away from you. They need a [perspective](#perspective-and-3d) on the parent to look 3D.

::classes rotate-0 rotate-1 rotate-3 rotate-6 rotate-12 rotate-45 rotate-90 rotate-180 -rotate-12 rotate-x-50 rotate-y-25 rotate-z-45 rotate-[17deg]

```preview
<div class="flex flex-wrap gap-10 p-2">
  <div class="grid size-20 rotate-6 place-items-center rounded-xl bg-sky-6 font-mono text-xs text-white">rotate-6</div>
  <div class="grid size-20 rotate-45 place-items-center rounded-xl bg-violet-6 font-mono text-xs text-white">rotate-45</div>
  <div class="grid size-20 -rotate-12 place-items-center rounded-xl bg-pink-6 font-mono text-xs text-white">-rotate-12</div>
</div>
```

## Scale

Grows or shrinks a box. The number is a percentage of its normal size: `scale-110` is 110%, a little bigger, and `scale-50` is half the size. `scale-x-*` and `scale-y-*` stretch only one way, and `-scale-x-100` flips the box like a mirror.

Keep hover scaling small (`scale-105`). A big jump feels jumpy. Press this button:

::classes scale-0 scale-50 scale-75 scale-90 scale-95 scale-100 scale-105 scale-110 scale-125 scale-150 scale-x-50 scale-y-125 -scale-x-100

```preview
<div class="flex flex-wrap items-center gap-10 p-2">
  <div class="grid size-20 scale-75 place-items-center rounded-xl bg-sky-6 font-mono text-xs text-white">scale-75</div>
  <div class="grid size-20 place-items-center rounded-xl bg-violet-6 font-mono text-xs text-white">scale-100</div>
  <div class="grid size-20 scale-125 place-items-center rounded-xl bg-pink-6 font-mono text-xs text-white">scale-125</div>
  <button class="rounded-lg bg-amber-6 px-4 py-2 font-semibold text-white transition hover:scale-105 active:scale-95">Press me</button>
</div>
```

## Skew

Slants a box, the way italic slants letters: `skew-x-12` leans it sideways by 12 degrees. It's rare in an interface, but it makes a dynamic stripe or ribbon.

::classes skew-0 skew-3 skew-6 skew-12 skew-x-12 skew-y-3 -skew-x-6

```preview
<div class="flex flex-wrap gap-10 p-2">
  <div class="grid size-20 skew-x-12 place-items-center rounded-xl bg-sky-6 font-mono text-xs text-white">skew-x-12</div>
  <div class="grid size-20 -skew-y-6 place-items-center rounded-xl bg-violet-6 font-mono text-xs text-white">-skew-y-6</div>
</div>
```

## Transform origin

The point a box turns and grows around. By default it's the middle (`origin-center`), so a rotated box spins in place. `origin-top-left` makes it swing around its top-left corner, like a door on its hinge, and `origin-top` makes a dropdown menu grow down from its top edge.

::classes origin-center origin-top origin-top-right origin-right origin-bottom-right origin-bottom origin-bottom-left origin-left origin-top-left origin-[33%_75%]

```preview
<div class="flex flex-wrap gap-12 p-4">
  <div class="size-20 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="size-20 origin-center rotate-45 rounded-xl bg-sky-6/80"></div></div>
  <div class="size-20 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="size-20 origin-top-left rotate-12 rounded-xl bg-violet-6/80"></div></div>
  <div class="size-20 rounded-xl bg-gray-2 dark:bg-gray-9"><div class="size-20 origin-bottom scale-75 rounded-xl bg-pink-6/80"></div></div>
</div>
```

From the left: turned around its center, swung around its top-left corner, and shrunk down toward its bottom edge.

## Perspective and 3D

A 3D turn (`rotate-x-*`, `rotate-y-*`) looks flat unless the browser knows how far away you are. `perspective-*` on the **parent** sets that distance: `perspective-near` is close up, so the effect is strong, and `perspective-distant` is far away, so it's gentle.

Two more classes help with 3D cards:

- `transform-3d` keeps the children in the same 3D space as their parent, for a card made of a front and a back;
- `backface-hidden` hides a box when it's turned away from you, so you don't see the back of the front.

::classes perspective-dramatic perspective-near perspective-normal perspective-midrange perspective-distant perspective-none perspective-origin-center perspective-origin-top-left transform-flat transform-3d backface-visible backface-hidden

```preview
<div class="flex flex-wrap gap-12 p-4">
  <div class="perspective-near"><div class="grid size-24 rotate-x-45 place-items-center rounded-xl bg-sky-6 font-mono text-xs text-white">rotate-x-45</div></div>
  <div class="perspective-near"><div class="grid size-24 rotate-y-45 place-items-center rounded-xl bg-violet-6 font-mono text-xs text-white">rotate-y-45</div></div>
  <div class="perspective-distant"><div class="grid size-24 rotate-y-45 place-items-center rounded-xl bg-pink-6 font-mono text-xs text-white">distant</div></div>
</div>
```

The last two are the same turn: with `perspective-near` it looks deep, and with `perspective-distant` almost flat.

## Hardware acceleration and removing transforms

`transform-gpu` asks the browser to draw the box on its own layer with the graphics card, which can make a heavy animation smoother. Only reach for it when an animation stutters. `transform-none` removes every transform, for example at a breakpoint: `rotate-3 md:transform-none`.

::classes transform-gpu transform-cpu transform-none

## Putting it together {#putting-it-together}

A card that rises on hover, with an arrow that slides along:

```preview
<a href="#putting-it-together" class="group block max-w-xs rounded-2xl bg-white p-5 shadow-md ring-1 ring-gray-3 transition hover:(-translate-y-1 shadow-xl) dark:(bg-gray-10 ring-gray-8)">
  <p class="font-semibold text-gray-12 dark:text-white">Read the guide</p>
  <p class="mt-1 flex items-center gap-1 text-sm text-indigo-7 dark:text-indigo-4">Start here <span class="transition group-hover:translate-x-1">→</span></p>
</a>
```

```html
<a class="group transition hover:(-translate-y-1 shadow-xl) …">
  …
  Start here <span class="transition group-hover:translate-x-1">→</span>
</a>
```

- `hover:(-translate-y-1 shadow-xl)` lifts the card 4px and gives it a bigger shadow, so it looks like it rises toward you.
- `group` on the card and `group-hover:translate-x-1` on the arrow move the arrow 4px right whenever the **card** is hovered (see [Group, peer and has](/group-peer-has)).
- `transition` on both makes the movement smooth.
