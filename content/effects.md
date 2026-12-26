---
title: Effects
description: Box shadows, rings, inset shadows, text shadows, opacity, blend modes, masks and shapes to clip to.
---

Effects are the finishing touches that give a flat design some depth. A shadow lifts a card off the page, a ring outlines a field, and opacity fades something back.

```html
<div class="rounded-2xl bg-white p-6 shadow-lg">A card that floats</div>
```

Read it as: a white card with a large, soft shadow under it, so it looks raised above the page.

Shadows, inset shadows, rings and ring offsets are all drawn with the same CSS property, `box-shadow`. Kbach combines them for you, so `shadow-lg ring-2 ring-offset-4` gives you all three, instead of the last one replacing the others.

On React Native, `shadow-*` and `opacity-*` work. Shadow colors, rings, inset shadows, text shadows, blend modes, masks and clips are web only, marked **Web only** in the tables.

## Box shadow

A shadow under the box. The bigger the size, the higher the box seems to float:

- `shadow-xs` and `shadow-sm` are a hint of depth, for buttons and fields;
- `shadow-md` and `shadow-lg` are for cards;
- `shadow-xl` and `shadow-2xl` are for things floating well above the page, like a dialog or a dropdown menu.

A shadow needs a background on the box. On a see-through box, the shadow shows through it.

::classes shadow-2xs shadow-xs shadow-sm shadow-md shadow-lg shadow-xl shadow-2xl shadow-inner shadow-none

```preview
<div class="flex flex-wrap gap-6">
  <div class="grid size-24 place-items-center rounded-xl bg-white font-mono text-xs text-gray-8 shadow-sm dark:(bg-gray-8 text-gray-3)">shadow-sm</div>
  <div class="grid size-24 place-items-center rounded-xl bg-white font-mono text-xs text-gray-8 shadow-md dark:(bg-gray-8 text-gray-3)">shadow-md</div>
  <div class="grid size-24 place-items-center rounded-xl bg-white font-mono text-xs text-gray-8 shadow-lg dark:(bg-gray-8 text-gray-3)">shadow-lg</div>
  <div class="grid size-24 place-items-center rounded-xl bg-white font-mono text-xs text-gray-8 shadow-2xl dark:(bg-gray-8 text-gray-3)">shadow-2xl</div>
</div>
```

A shadow that grows on hover makes a card feel like it lifts toward you: `shadow-md transition-shadow hover:shadow-xl`.

## Shadow color

Shadows are a soft black by default. A colored shadow under a colored button makes it glow: `shadow-lg shadow-sky-6/40` is a large shadow in the button's own blue, at 40%. Keep the opacity low (20% to 50%), or it looks heavy.

::classes shadow-black/20 shadow-sky-6 shadow-sky-6/40 shadow-pink-6/50

```preview
<div class="flex flex-wrap gap-6">
  <button class="rounded-xl bg-sky-6 px-5 py-3 font-semibold text-white shadow-lg shadow-sky-6/40">shadow-sky-6/40</button>
  <button class="rounded-xl bg-pink-6 px-5 py-3 font-semibold text-white shadow-lg shadow-pink-6/50">shadow-pink-6/50</button>
</div>
```

## Inset shadow

A shadow **inside** the box, along its top edge, so it looks pressed in rather than raised. It suits a text field or a toggle's track.

::classes inset-shadow-2xs inset-shadow-xs inset-shadow-sm inset-shadow-none inset-shadow-sky-6

```preview
<div class="flex flex-wrap gap-6">
  <div class="grid size-24 place-items-center rounded-xl bg-gray-1 font-mono text-xs text-gray-8 inset-shadow-sm dark:(bg-gray-9 text-gray-3)">inset-shadow-sm</div>
  <input placeholder="An input" class="h-10 rounded-lg bg-gray-1 px-3 text-sm text-gray-12 inset-shadow-xs ring-1 ring-gray-3 dark:(bg-gray-9 text-white ring-gray-8)" />
</div>
```

## Ring

A ring is a solid line around a box, like a border, but with two advantages:

- it takes **no space**, so adding one on hover or focus never moves anything;
- it follows the rounded corners.

`ring-1 ring-gray-3` is a quiet outline for a card, and `ring-2 ring-sky-6` a clear focus ring for a field. A bare `ring` is 1px in the text color. `ring-inset` (or `inset-ring-*`) draws it on the inside edge instead.

::classes ring-0 ring ring-1 ring-2 ring-4 ring-8 ring-inset ring-sky-6 ring-sky-6/50 inset-ring inset-ring-2 inset-ring-sky-6

```preview
<div class="flex flex-wrap items-center gap-6">
  <div class="size-16 rounded-xl bg-white ring-1 ring-gray-3 dark:(bg-gray-9 ring-gray-7)"></div>
  <div class="size-16 rounded-xl bg-white ring-2 ring-sky-6 dark:bg-gray-9"></div>
  <div class="size-16 rounded-full bg-white ring-4 ring-violet-6/50 dark:bg-gray-9"></div>
  <div class="size-16 rounded-xl bg-sky-2 inset-ring-2 inset-ring-sky-6 dark:bg-sky-10"></div>
</div>
```

Border or ring? Use a border for a line that's always there and part of the box's size, and a ring for one that comes and goes (hover, focus, selected).

## Ring offset

A gap between the box and its ring. The gap is filled with the offset color, not see-through, so set it to the background behind the box: `ring-offset-white` on a white page, and `dark:ring-offset-gray-10` in dark mode.

It's the classic look for a selected avatar or color swatch.

::classes ring-offset-0 ring-offset-1 ring-offset-2 ring-offset-4 ring-offset-8 ring-offset-white ring-offset-gray-10

```preview
<div class="flex flex-wrap items-center gap-8">
  <div class="size-14 rounded-full bg-amber-5 ring-2 ring-amber-5 ring-offset-2 ring-offset-white dark:ring-offset-gray-10"></div>
  <div class="size-14 rounded-full bg-sky-6 ring-2 ring-sky-6 ring-offset-4 ring-offset-white dark:ring-offset-gray-10"></div>
</div>
```

## Text shadow

A shadow behind the letters. A soft one (`text-shadow-sm`) helps white text stay readable on top of a photo. A colored one makes a glow.

::classes text-shadow-2xs text-shadow-xs text-shadow-sm text-shadow-md text-shadow-lg text-shadow-none text-shadow-sky-6

```preview
<div class="space-y-2 text-3xl font-bold text-gray-12 dark:text-white">
  <p class="text-shadow-sm">text-shadow-sm</p>
  <p class="text-shadow-lg">text-shadow-lg</p>
  <p class="text-white text-shadow-lg text-shadow-sky-6">text-shadow-sky-6</p>
</div>
```

## Opacity

How see-through the **whole box** is, its content included: `opacity-50` is half see-through, and `opacity-0` invisible (but still there, taking its space and its clicks).

Two common uses: a disabled button (`disabled:opacity-50`), and fading something in, with `opacity-0` that turns into `opacity-100` with a [transition](/transitions-animation).

::classes opacity-0 opacity-5 opacity-25 opacity-50 opacity-75 opacity-100

```preview
<div class="flex gap-4">
  <div class="size-16 rounded-xl bg-sky-6 opacity-100"></div>
  <div class="size-16 rounded-xl bg-sky-6 opacity-75"></div>
  <div class="size-16 rounded-xl bg-sky-6 opacity-50"></div>
  <div class="size-16 rounded-xl bg-sky-6 opacity-25"></div>
</div>
```

To make **only the background** see-through and keep the text solid, use a color with a slash instead: `bg-black/50`.

## Mix and background blend mode

Blend modes mix a box's colors with the colors behind it, the way layers mix in a photo editor. `mix-blend-multiply` darkens where colors overlap, like ink on paper, and `mix-blend-screen` lightens, like light from projectors. `bg-blend-*` does the same between a box's own background layers, such as a photo and a color on top of it.

::classes mix-blend-normal mix-blend-multiply mix-blend-screen mix-blend-overlay mix-blend-darken mix-blend-lighten mix-blend-difference mix-blend-plus-lighter bg-blend-normal bg-blend-multiply bg-blend-screen bg-blend-overlay

```preview
<div class="isolate flex">
  <div class="size-24 rounded-full bg-sky-5 mix-blend-multiply"></div>
  <div class="-ml-8 size-24 rounded-full bg-pink-5 mix-blend-multiply"></div>
  <div class="-ml-8 size-24 rounded-full bg-amber-4 mix-blend-multiply"></div>
</div>
```

The circles overlap with `mix-blend-multiply`, so the overlaps get darker. `isolate` on the parent keeps them from blending with the page behind.

## Mask

A mask fades part of a box out, so the page shows through. It's used to fade the edge of a photo or a scrolling list softly into the background.

Read `mask-b-from-50%` as "fade out toward the **b**ottom, starting **from** half way": the top half stays solid, and the bottom half fades away. The letters are the sides, as elsewhere (`t`, `b`, `l`, `r`, and `x` or `y` for two sides). `mask-radial-*` fades from the middle outward. Several mask classes on one box combine.

::classes mask-t-from-50% mask-b-from-50% mask-b-to-80% mask-l-from-0% mask-x-from-70% mask-y-from-70% mask-radial-from-40% mask-radial-to-80% mask-conic-from-60%

```preview
<div class="grid grid-cols-3 gap-4">
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-4 to-violet-6 mask-b-from-40%"></div>
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-4 to-violet-6 mask-x-from-60%"></div>
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-4 to-violet-6 mask-radial-from-30%"></div>
</div>
```

`mask-b-from-40%`, `mask-x-from-60%` and `mask-radial-from-30%`.

## Clip to a shape {#clip}

A mask fades; `clip-*` cuts. Whatever is outside the shape is gone, and can't be clicked either:

```preview
<div class="flex flex-wrap gap-4">
  <div class="size-20 bg-linear-to-br from-sky-5 to-violet-6 clip-hexagon"></div>
  <div class="size-20 bg-linear-to-br from-sky-5 to-violet-6 clip-star"></div>
  <div class="size-20 bg-linear-to-br from-sky-5 to-violet-6 clip-diamond"></div>
  <div class="size-20 bg-linear-to-br from-sky-5 to-violet-6 clip-arrow-right"></div>
  <div class="h-20 w-32 bg-linear-to-br from-sky-5 to-violet-6 clip-ticket"></div>
  <div class="h-20 w-32 bg-linear-to-br from-sky-5 to-violet-6 clip-parallelogram"></div>
</div>
```

The shape stretches to the box, so give a star or a hexagon a square one (`size-20`). `clip-slant-b` cuts the bottom edge of a page section at an angle. Write any other shape in brackets, with `_` for spaces: `clip-[circle(40%)]`.

A shadow, a ring and an outline sit outside the box, so the clip cuts them off too. On a button that hides the keyboard's focus outline: show focus another way, such as a new background color.

::classes clip-circle clip-ellipse clip-triangle clip-triangle-down clip-triangle-left clip-triangle-right clip-diamond clip-pentagon clip-hexagon clip-octagon clip-star clip-cross clip-arrow-left clip-arrow-right clip-chevron-left clip-chevron-right clip-parallelogram clip-trapezoid clip-ticket clip-slant-t clip-slant-b clip-none clip-[circle(40%)]

## Putting it together {#putting-it-together}

A pricing card that lifts on hover, with a ring for its outline and a glowing button:

```preview
<div class="max-w-xs rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3 transition-shadow hover:shadow-xl dark:(bg-gray-10 ring-gray-8)">
  <p class="font-semibold text-gray-12 dark:text-white">Team</p>
  <p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Point at this card: its shadow grows.</p>
  <button class="mt-4 w-full rounded-lg bg-indigo-6 px-4 py-2 font-semibold text-white shadow-lg shadow-indigo-6/40">Choose</button>
</div>
```

```html
<div class="shadow-md ring-1 ring-gray-3 transition-shadow hover:shadow-xl …">
  …
  <button class="bg-indigo-6 shadow-lg shadow-indigo-6/40 …">Choose</button>
</div>
```

- `shadow-md ring-1 ring-gray-3` is a soft shadow and a hairline outline at the same time. They add up, because Kbach combines them.
- `transition-shadow hover:shadow-xl` grows the shadow smoothly when you point at the card.
- `shadow-lg shadow-indigo-6/40` gives the button a soft indigo glow.
