---
title: Backgrounds
description: Fill a box with a color, a gradient or a picture.
---

```preview mark="bg-sky-8 bg-linear-to-r from-sky-5 to-indigo-7 bg-sky-7/20"
<div class="grid grid-cols-3 gap-3">
  <div class="h-24 rounded-xl bg-sky-8"></div>
  <div class="h-24 rounded-xl bg-linear-to-r from-sky-5 to-indigo-7"></div>
  <div class="h-24 rounded-xl bg-sky-7/20"></div>
</div>
```

A color, a gradient, and a color you can see through.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A plain color | `bg-gray-2`, `bg-indigo-7` |
| A soft tint | `bg-indigo-6/10` |
| A dark layer over a photo | `absolute inset-0 bg-black/50` |
| A gradient | `bg-linear-to-r from-sky-5 to-indigo-7` |
| A list that fades out at the end | [`mask-b-from-80%`](/effects#mask) |
| A photo behind text | `bg-[url(/img/hero.jpg)] bg-cover bg-center` |

## Color {#background-color}

`bg-` and any color from the [palette](/colors), or your own in brackets. A slash makes it see-through: `/50` is half.

::classes bg-black bg-white bg-gray-{1,2,3,6,9,12} bg-sky-{1..12} bg-sky-6/50 bg-inherit bg-current bg-transparent bg-[#c7a25d]

## Gradients {#gradients}

First the shape, then the colors:

```preview mark="bg-linear-to-r bg-radial bg-conic from-amber-4 to-rose-6 via-sky-5"
<div class="grid grid-cols-3 gap-3">
  <div class="h-24 rounded-xl bg-linear-to-r from-amber-4 to-rose-6"></div>
  <div class="h-24 rounded-xl bg-radial from-amber-4 to-rose-6"></div>
  <div class="h-24 rounded-xl bg-conic from-indigo-6 via-sky-5 to-indigo-6"></div>
</div>
```

After `to-` comes the direction: `t`, `r`, `b`, `l`, or a corner like `br`. A number is an angle: `bg-linear-45`.

::classes bg-linear-to-t bg-linear-to-tr bg-linear-to-r bg-linear-to-br bg-linear-to-b bg-linear-to-bl bg-linear-to-l bg-linear-to-tl bg-linear-45 bg-linear-[25deg] bg-radial bg-radial-[at_25%_25%] bg-conic bg-conic-180 bg-none

### The colors {#gradient-color-stops}

`from-*` is the first color, `to-*` the last, and `via-*` one in the middle. A percentage says where a color sits:

```preview mark="from-10% via-30% to-90%"
<div class="space-y-3">
  <div class="h-10 rounded-lg bg-linear-to-r from-sky-4 via-violet-5 to-pink-6"></div>
  <div class="h-10 rounded-lg bg-linear-to-r from-sky-4 from-10% via-violet-5 via-30% to-pink-6 to-90%"></div>
</div>
```

`to-transparent` fades a color away to nothing.

::classes from-sky-4 via-violet-5 to-pink-6 via-none from-transparent to-white/0 from-10% via-30% to-90%

## Pictures {#background-image}

Write the address in brackets, as you would in an `<img>`:

```preview mark="bg-size-[40px_40px] bg-size-[56px_56px] bg-center bg-no-repeat"
<div class="grid grid-cols-2 gap-3">
  <div class="h-28 rounded-xl bg-gray-2 bg-[url(/kbach-logo-128.png)] bg-size-[40px_40px] dark:bg-gray-9"></div>
  <div class="h-28 rounded-xl bg-gray-2 bg-[url(/kbach-logo-128.png)] bg-size-[56px_56px] bg-center bg-no-repeat dark:bg-gray-9"></div>
</div>
```

- `bg-cover` fills the box and crops the rest. `bg-contain` shows the whole picture.
- `bg-center` keeps the middle in view.
- A small picture repeats like tiles, until you add `bg-no-repeat`.
- For an address in a CSS variable, say that it's an image: `bg-[image:var(--hero)]`.

> [!TIP] Is the picture part of the content?
> Use an [`<img>`](/images) with an `alt` text. A screen reader can't see a background.

::classes bg-auto bg-cover bg-contain bg-size-[200px_100px] bg-center bg-top bg-bottom bg-left bg-right bg-top-left bg-top-right bg-bottom-left bg-bottom-right bg-position-[center_top_1rem] bg-repeat bg-no-repeat bg-repeat-x bg-repeat-y bg-repeat-space bg-repeat-round bg-[url(/img/hero.png)]

### Where it starts, and how it scrolls {#background-origin-and-attachment}

`bg-fixed` keeps the picture still while the page moves over it. `bg-origin-*` and `bg-clip-*` say how far under the border and the padding the background reaches. For a gradient in the letters, use [`text-gradient`](/typography#gradient-text).

::classes bg-fixed bg-local bg-scroll bg-origin-border bg-origin-padding bg-origin-content bg-clip-border bg-clip-padding bg-clip-content bg-clip-text

## On React Native {#react-native}

Only colors work. For a gradient, use `expo-linear-gradient`. For a picture, use an `Image` with `absolute inset-0`.

## Example: a banner {#putting-it-together}

```preview mark="bg-linear-to-br from-indigo-6 to-violet-8 bg-white/10"
<div class="rounded-2xl bg-linear-to-br from-indigo-6 to-violet-8 p-6 text-white">
  <p class="text-2xl font-bold">Water Festival</p>
  <p class="mt-1 text-indigo-1">Three days of boat races in Phnom Penh.</p>
  <div class="mt-4 w-fit rounded-lg bg-white/10 px-4 py-2 text-sm font-medium">5 to 7 November</div>
</div>
```
