---
title: Effects
description: Shadows, rings, see-through boxes, and shapes that fade or cut.
---

```preview mark="shadow-md hover:shadow-xl transition-shadow"
<div class="max-w-xs rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3 transition-shadow hover:shadow-xl dark:(bg-gray-10 ring-gray-8)">
  <p class="font-semibold text-gray-12 dark:text-white">Point at this card</p>
  <p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Its shadow grows, so it seems to lift.</p>
</div>
```

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A card that floats | `shadow-md` |
| A menu or a dialog above the page | `shadow-xl` |
| A thin line that takes no space | `ring-1 ring-gray-3` |
| A button that looks off | `disabled:opacity-50` |
| A see-through background, with solid text | `bg-black/50` |
| A list that fades out at the bottom | `mask-b-from-80%` |
| A star, a ticket, a hexagon | `clip-star` |

## Shadow {#box-shadow}

The bigger the shadow, the higher the box seems to be:

```preview mark="shadow-sm shadow-md shadow-lg shadow-2xl"
<div class="flex flex-wrap gap-6 text-xs font-medium text-gray-12 dark:text-white">
  <div class="grid size-20 place-items-center rounded-xl bg-white shadow-sm dark:bg-gray-8">sm</div>
  <div class="grid size-20 place-items-center rounded-xl bg-white shadow-md dark:bg-gray-8">md</div>
  <div class="grid size-20 place-items-center rounded-xl bg-white shadow-lg dark:bg-gray-8">lg</div>
  <div class="grid size-20 place-items-center rounded-xl bg-white shadow-2xl dark:bg-gray-8">2xl</div>
</div>
```

Give the box a background, or the shadow shows through it.

::classes shadow-2xs shadow-xs shadow-sm shadow-md shadow-lg shadow-xl shadow-2xl shadow-inner shadow-none

### In a color {#shadow-color}

```preview mark="shadow-lg shadow-indigo-6/40"
<button class="rounded-xl bg-indigo-7 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-6/40" type="button">Glow</button>
```

The size and the color are two classes. Keep the color light, from `/20` to `/50`.

::classes shadow-black/20 shadow-sky-6 shadow-sky-6/40 shadow-pink-6/50

### Inside the box {#inset-shadow}

It looks pressed in, for a field or the track of a switch.

::classes inset-shadow-2xs inset-shadow-xs inset-shadow-sm inset-shadow-none inset-shadow-sky-6

## Ring {#ring}

A line around the box that takes **no space**, so nothing moves when it appears:

```preview mark="ring-1 ring-2 ring-4 ring-offset-4 ring-sky-7/40"
<div class="flex flex-wrap items-center gap-6">
  <div class="size-16 rounded-xl bg-white ring-1 ring-gray-4 dark:(bg-gray-9 ring-gray-7)"></div>
  <div class="size-16 rounded-xl bg-white ring-2 ring-sky-7 dark:bg-gray-9"></div>
  <div class="size-16 rounded-full bg-white ring-4 ring-sky-7/40 dark:bg-gray-9"></div>
  <div class="size-14 rounded-full bg-sky-8 ring-2 ring-sky-7 ring-offset-4 ring-offset-white dark:ring-offset-gray-10"></div>
</div>
```

- Use a [border](/borders) for a line that's always there, and a ring for hover, focus or "selected".
- The gap of `ring-offset-4` is painted, not see-through. Give it the color of the page behind it.
- A shadow and a ring work together on the same box.

::classes ring-0 ring ring-1 ring-2 ring-4 ring-8 ring-inset ring-sky-6 ring-sky-6/50 inset-ring inset-ring-2 inset-ring-sky-6 ring-offset-0 ring-offset-1 ring-offset-2 ring-offset-4 ring-offset-8 ring-offset-white ring-offset-gray-10

## Opacity {#opacity}

`opacity-50` makes the whole box half see-through, with everything in it. To fade only the background, use a color with a slash: `bg-black/50`.

::classes opacity-0 opacity-5 opacity-25 opacity-50 opacity-75 opacity-100

A box at `opacity-0` still takes its place and can still be clicked. To remove it, use [`hidden`](/display).

## Text shadow {#text-shadow}

A small one keeps white text readable over a photo:

```preview mark="text-shadow-md"
<div class="rounded-xl bg-linear-to-br from-amber-3 to-sky-4 p-6">
  <p class="text-3xl font-bold text-white text-shadow-md">Sunrise in Kep</p>
</div>
```

::classes text-shadow-2xs text-shadow-xs text-shadow-sm text-shadow-md text-shadow-lg text-shadow-none text-shadow-sky-6

## Fade an edge {#mask}

`mask-b-from-50%` fades toward the **b**ottom, starting half way down:

```preview mark="mask-b-from-40% mask-x-from-60% mask-radial-from-30%"
<div class="grid grid-cols-3 gap-3">
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-5 to-indigo-7 mask-b-from-40%"></div>
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-5 to-indigo-7 mask-x-from-60%"></div>
  <div class="h-28 rounded-xl bg-linear-to-br from-sky-5 to-indigo-7 mask-radial-from-30%"></div>
</div>
```

::classes mask-t-from-50% mask-b-from-50% mask-b-to-80% mask-l-from-0% mask-x-from-70% mask-y-from-70% mask-radial-from-40% mask-radial-to-80% mask-conic-from-60%

::classes mask-t-to-80% mask-r-from-50% mask-r-to-80% mask-l-to-80% mask-x-to-80% mask-y-to-80% mask-linear-45 mask-linear-from-20% mask-linear-to-80% mask-conic-90 mask-conic-to-80% mask-circle mask-ellipse mask-radial-closest-side mask-radial-at-top-left mask-none

### Cut it to a picture {#mask-image}

Your own picture can be the mask. Where the picture is see-through, the box is gone:

```html
<div class="size-24 bg-sky-8 mask-[url(/star.svg)] mask-contain mask-center mask-no-repeat"></div>
```

The box is blue, in the shape of the star. It's a way to give a one-color drawing any color you like. The words after `mask-` are the same as for a [background picture](/backgrounds#background-image).

::classes mask-auto mask-cover mask-contain mask-center mask-top mask-right mask-bottom mask-left mask-top-left mask-repeat mask-no-repeat mask-repeat-x mask-repeat-y mask-repeat-space mask-repeat-round

These are for when you need to be exact:

::classes mask-clip-border mask-clip-padding mask-clip-content mask-clip-view mask-no-clip mask-origin-border mask-origin-padding mask-origin-content mask-origin-fill mask-add mask-subtract mask-intersect mask-exclude mask-alpha mask-luminance mask-match mask-type-alpha mask-type-luminance

## Clip to a shape {#clip}

A mask fades, a clip cuts:

```preview mark="clip-hexagon clip-star clip-ticket clip-arrow-right"
<div class="flex flex-wrap gap-4">
  <div class="size-20 bg-sky-8 clip-hexagon"></div>
  <div class="size-20 bg-sky-8 clip-star"></div>
  <div class="size-20 bg-sky-8 clip-arrow-right"></div>
  <div class="h-20 w-32 bg-sky-8 clip-ticket"></div>
</div>
```

- The shape stretches with the box, so give a star a square one.
- Shadows, rings and outlines are cut off too. On a button, show the focus with a color.
- For another shape, use brackets: `clip-[circle(40%)]`.

::classes clip-circle clip-ellipse clip-triangle clip-triangle-down clip-triangle-left clip-triangle-right clip-diamond clip-pentagon clip-hexagon clip-octagon clip-star clip-cross clip-arrow-left clip-arrow-right clip-chevron-left clip-chevron-right clip-parallelogram clip-trapezoid clip-ticket clip-slant-t clip-slant-b clip-none clip-[circle(40%)]

## Mix with what's behind {#mix-and-background-blend-mode}

```preview mark="isolate mix-blend-multiply"
<div class="isolate flex">
  <div class="size-20 rounded-full bg-sky-5 mix-blend-multiply"></div>
  <div class="-ml-6 size-20 rounded-full bg-pink-5 mix-blend-multiply"></div>
  <div class="-ml-6 size-20 rounded-full bg-amber-4 mix-blend-multiply"></div>
</div>
```

`multiply` darkens where colors meet, like ink, and `screen` lightens, like light. `isolate` on the parent keeps them from mixing with the page. `bg-blend-*` mixes a box's own picture and color.

::classes mix-blend-normal mix-blend-multiply mix-blend-screen mix-blend-overlay mix-blend-darken mix-blend-lighten mix-blend-difference mix-blend-plus-lighter bg-blend-normal bg-blend-multiply bg-blend-screen bg-blend-overlay mix-blend-color-dodge mix-blend-color-burn mix-blend-hard-light mix-blend-soft-light mix-blend-exclusion mix-blend-hue mix-blend-saturation mix-blend-color mix-blend-luminosity

## On React Native {#react-native}

`shadow-*` sizes and `opacity-*` work. The rest is web only.
