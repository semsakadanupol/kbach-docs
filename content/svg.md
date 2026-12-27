---
title: SVG
description: Color the inside and the lines of an SVG drawing.
---

```preview mark="text-gray-8 hover:text-rose-6 fill-none stroke-current stroke-2"
<button class="inline-flex items-center gap-2 font-medium text-gray-8 transition-colors hover:text-rose-6 dark:text-gray-3" type="button">
  <svg viewBox="0 0 24 24" class="size-6 fill-none stroke-current stroke-2"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></svg>
  Point at me
</button>
```

`stroke-current` draws the lines in the **text's color**. So the heart follows the button, on hover and in the dark, with no classes of its own for it.

For ready-made icons, see [Icons](/icons).

## The inside and the line {#fill}

```preview mark="fill-sky-7 stroke-sky-7 fill-sky-3 fill-none stroke-2"
<div class="flex gap-6">
  <svg viewBox="0 0 24 24" class="size-14 fill-sky-7"><circle cx="12" cy="12" r="9"/></svg>
  <svg viewBox="0 0 24 24" class="size-14 fill-none stroke-sky-7 stroke-2"><circle cx="12" cy="12" r="9"/></svg>
  <svg viewBox="0 0 24 24" class="size-14 fill-sky-3 stroke-sky-7 stroke-2"><circle cx="12" cy="12" r="9"/></svg>
</div>
```

- `fill-*` is the inside. A shape with no class is filled with black.
- `stroke-*` is the line, in any color from the [palette](/colors).
- `fill-current` and `stroke-current` take the text's color.

::classes fill-none fill-current fill-sky-6 fill-sky-6/50 fill-black fill-white stroke-none stroke-current stroke-sky-6 stroke-black stroke-white

## How thick the line is {#stroke-width}

The number is in the drawing's own units, not pixels, so the line grows with the drawing.

::classes stroke-0 stroke-1 stroke-2 stroke-[1.5] stroke-[3]

## On React Native {#react-native}

Drawings are made with `react-native-svg`, which has its own `fill` and `stroke` props. These classes are web only.
