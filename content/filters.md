---
title: Filters
description: Blur, gray out or brighten a box, or whatever is behind it.
---

```preview mark="bg-white/20 backdrop-blur-md"
<div class="relative h-44 overflow-hidden rounded-2xl bg-linear-to-br from-sky-5 via-violet-6 to-pink-6">
  <div class="absolute -top-6 -left-6 size-32 rounded-full bg-amber-4"></div>
  <div class="absolute right-10 bottom-4 size-24 rounded-full bg-emerald-4"></div>
  <div class="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-xl border border-white/30 bg-white/20 p-4 font-semibold text-white backdrop-blur-md">Frosted glass</div>
</div>
```

A `backdrop-` filter changes what's **behind** the box. The box has to be a little see-through, like `bg-white/20`. Without `backdrop-`, a filter changes the box itself.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Frosted glass | `bg-white/20 backdrop-blur-md` |
| A header the page shows through | `bg-white/70 backdrop-blur-md` |
| A gray logo that gets its color on hover | `grayscale hover:grayscale-0` |
| A picture that brightens on hover | `hover:brightness-110` |
| A soft glow in the background | `blur-3xl` on a colored circle |
| A shadow that follows an icon's shape | `drop-shadow-lg` |

## On the box {#filters}

```preview mark="blur-xs grayscale sepia hue-rotate-90 saturate-200"
<div class="flex flex-wrap gap-3">
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6"></div>
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6 blur-xs"></div>
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6 grayscale"></div>
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6 sepia"></div>
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6 hue-rotate-90"></div>
  <div class="size-16 rounded-xl bg-linear-to-br from-sky-4 to-pink-6 saturate-200"></div>
</div>
```

The first has no filter. Then: blur, grayscale, sepia, hue rotate and saturate. You can use several together.

### Blur {#blur}

::classes blur-none blur-xs blur-sm blur-md blur-lg blur-xl blur-2xl blur-3xl blur-[2px]

### Brightness and contrast {#brightness-and-contrast}

100 changes nothing. `brightness-50` is half as bright.

::classes brightness-0 brightness-50 brightness-75 brightness-100 brightness-125 brightness-150 brightness-200 contrast-0 contrast-50 contrast-100 contrast-125 contrast-150 contrast-200

### Color {#color}

`grayscale`, `sepia` and `invert` go all the way, and a number goes part of it: `grayscale-50`. `saturate-200` makes colors twice as strong, and `hue-rotate-90` turns them around the color wheel.

::classes grayscale grayscale-0 grayscale-50 sepia sepia-0 sepia-50 invert invert-0 invert-20 saturate-0 saturate-50 saturate-100 saturate-150 saturate-200 hue-rotate-0 hue-rotate-15 hue-rotate-90 hue-rotate-180 -hue-rotate-60

### A shadow with the drawing's shape {#drop-shadow}

[`shadow-*`](/effects#box-shadow) follows the box. `drop-shadow-*` follows what's drawn in it:

```preview mark="shadow-lg drop-shadow-lg"
<div class="flex gap-10 text-amber-5">
  <kb-icon name="star" variant="solid" class="size-16 shadow-lg"></kb-icon>
  <kb-icon name="star" variant="solid" class="size-16 drop-shadow-lg"></kb-icon>
</div>
```

::classes drop-shadow-xs drop-shadow-sm drop-shadow-md drop-shadow-lg drop-shadow-xl drop-shadow-2xl drop-shadow-none drop-shadow-sky-6

## Behind the box {#backdrop-filters}

Every filter has a `backdrop-` version.

::classes backdrop-blur-sm backdrop-blur-md backdrop-blur-xl backdrop-brightness-50 backdrop-contrast-125 backdrop-grayscale backdrop-hue-rotate-90 backdrop-invert backdrop-opacity-50 backdrop-saturate-200 backdrop-sepia

## Take them off {#removing-filters}

`filter-none` removes them all, for example from a wider screen up: `blur-sm md:filter-none`.

::classes filter-none backdrop-filter-none
