---
title: Backgrounds
description: Background color, linear, radial and conic gradients with color stops, and background size, position, repeat, clip, origin and attachment.
---

A background is what's painted behind a box's content: a color, a gradient, or a picture. It fills the box out to its border, so it fills the padding too, which is why a button's padding takes its color.

```html
<div class="rounded-xl bg-sky-2 p-4">A pale blue card</div>
```

Read it as: a light blue (`sky-2`) background, behind 16px of padding, with rounded corners.

## Background color

`bg-` and a color: a name and a shade from 1 (the lightest) to 12 (the darkest). Light shades (1 to 3) make good backgrounds for cards and highlights, middle shades (6 to 8) for buttons with white text, and dark shades (10 to 12) for dark mode. See [Colors](/colors) for the whole palette.

A slash makes it see-through: `bg-sky-6/50` is half see-through, so whatever is behind shows through it. That's how you make a soft tint of any color, or a dark overlay on a photo (`bg-black/50`). For a color that isn't in the palette, write it in brackets: `bg-[#c7a25d]`.

::classes bg-black bg-white bg-gray-{1,2,3,6,9,12} bg-sky-{1..12} bg-sky-6/50 bg-inherit bg-current bg-transparent bg-[#c7a25d]

```preview
<div class="flex flex-wrap gap-3">
  <div class="size-16 rounded-xl bg-sky-2"></div>
  <div class="size-16 rounded-xl bg-sky-4"></div>
  <div class="size-16 rounded-xl bg-sky-6"></div>
  <div class="size-16 rounded-xl bg-sky-8"></div>
  <div class="size-16 rounded-xl bg-sky-10"></div>
  <div class="size-16 rounded-xl bg-sky-6/50"></div>
  <div class="size-16 rounded-xl bg-sky-6/20"></div>
</div>
```

From the left: `sky-2`, `sky-4`, `sky-6`, `sky-8`, `sky-10`, then `sky-6` at 50% and at 20%.

## Gradients

A gradient fades from one color into another. Making one takes two parts:

1. The **shape**: `bg-linear-to-r` fades from left to right, `bg-radial` spreads out from the middle, `bg-conic` sweeps around a point.
2. The **colors**: `from-*` and `to-*` (next section).

```html
<div class="bg-linear-to-r from-sky-4 to-violet-6">…</div>
```

Read it as: a gradient going right, from `sky-4` to `violet-6`. The direction after `to-` is `t`, `r`, `b` or `l` (top, right, bottom, left), or two together for a corner: `to-br` goes to the bottom right. For any angle, use a number: `bg-linear-45` is 45 degrees.

::classes bg-linear-to-t bg-linear-to-tr bg-linear-to-r bg-linear-to-br bg-linear-to-b bg-linear-to-bl bg-linear-to-l bg-linear-to-tl bg-linear-45 bg-linear-[25deg] bg-radial bg-radial-[at_25%_25%] bg-conic bg-conic-180 bg-none

```preview
<div class="grid grid-cols-3 gap-4">
  <div class="h-24 rounded-xl bg-linear-to-r from-sky-4 to-violet-6"></div>
  <div class="h-24 rounded-xl bg-radial from-amber-3 to-rose-6"></div>
  <div class="h-24 rounded-xl bg-conic from-emerald-4 via-sky-5 to-emerald-4"></div>
</div>
```

Linear, radial and conic.

## Gradient color stops

The colors a gradient passes through:

- `from-*` is the color it starts with;
- `to-*` is the color it ends with;
- `via-*` is a color in the middle, if you want three.

By default the colors are spread out evenly. A percentage moves a stop: `from-10%` holds the first color for the first 10%, before it starts to fade.

`to-transparent` fades the color away to nothing, which is a nice way to fade the bottom of a long list or a photo into the page.

::classes from-sky-4 via-violet-5 to-pink-6 from-transparent to-white/0 from-10% via-30% to-90%

```preview
<div class="space-y-3">
  <div class="h-12 rounded-xl bg-linear-to-r from-sky-4 to-pink-6"></div>
  <div class="h-12 rounded-xl bg-linear-to-r from-sky-4 via-violet-5 to-pink-6"></div>
  <div class="h-12 rounded-xl bg-linear-to-r from-sky-4 from-10% via-violet-5 via-30% to-pink-6 to-90%"></div>
</div>
```

Two colors, three colors, and three colors with their stops moved.

## Background clip

How far the background reaches. The useful one is `bg-clip-text`: it paints the background only behind the letters. Add `text-transparent` so the letters' own color doesn't cover it, and you get gradient text:

::classes bg-clip-border bg-clip-padding bg-clip-content bg-clip-text

```preview
<p class="bg-linear-to-r from-amber-5 via-orange-6 to-rose-6 bg-clip-text text-5xl font-black tracking-tight text-transparent">Kbach</p>
```

```html
<p class="bg-linear-to-r from-amber-5 via-orange-6 to-rose-6 bg-clip-text text-transparent">Kbach</p>
```

## Background size

How big a background picture is drawn:

- `bg-cover` makes it big enough to cover the whole box, and crops what's left over. Use it for a hero photo.
- `bg-contain` shows the whole picture, as big as fits, leaving empty space if the shapes don't match.
- `bg-auto` draws it at its own size.

::classes bg-auto bg-cover bg-contain bg-size-[200px_100px]

## Background position

Which part of a background picture you see when it's cropped, or where a small one sits: `bg-center` (the usual choice with `bg-cover`), `bg-top`, `bg-bottom-right` and so on.

::classes bg-top bg-bottom bg-center bg-left bg-right bg-top-left bg-top-right bg-bottom-left bg-bottom-right bg-position-[center_top_1rem]

## Background repeat

A background picture smaller than its box is repeated like tiles, which suits a pattern. `bg-no-repeat` draws it once.

::classes bg-repeat bg-no-repeat bg-repeat-x bg-repeat-y bg-repeat-space bg-repeat-round

```preview
<div class="grid grid-cols-2 gap-4">
  <div class="h-28 rounded-xl bg-gray-1 bg-[url(/kbach-logo-128.png)] bg-size-[40px_40px] bg-repeat dark:bg-gray-9"></div>
  <div class="h-28 rounded-xl bg-gray-1 bg-[url(/kbach-logo-128.png)] bg-size-[56px_56px] bg-center bg-no-repeat dark:bg-gray-9"></div>
</div>
```

On the left `bg-repeat` tiles the logo, and on the right `bg-no-repeat bg-center` draws it once in the middle.

## Background origin and attachment

Two finer settings for background pictures:

- **Origin** is where the picture starts: at the border, inside the padding, or at the content.
- **Attachment** is what happens on scroll. `bg-scroll` (the default) moves the picture with its box, `bg-local` moves it with the box's scrolling content, and `bg-fixed` keeps it still while the page scrolls over it.

::classes bg-origin-border bg-origin-padding bg-origin-content bg-fixed bg-local bg-scroll

## Background image

Any picture, by its URL in brackets: `bg-[url(/img/hero.png)]`. The path is the same as you'd use in an `<img>`.

If you set the image through a CSS variable, add a type hint, so Kbach knows it's an image and not a color: `bg-[image:var(--hero)]`.

::classes bg-[url(/img/hero.png)] bg-none

For a photo that's part of your content, like a product picture or an avatar, use an `<img>` with [object-cover](/layout#object-fit-and-position) instead. People with a screen reader can't see a background picture, but they can hear an `<img>`'s `alt` text.

## Putting it together {#putting-it-together}

A banner with a gradient, a soft see-through panel and gradient text:

```preview
<div class="rounded-2xl bg-linear-to-br from-indigo-6 to-violet-8 p-6">
  <div class="rounded-xl bg-white/10 p-5">
    <p class="text-sm font-medium text-indigo-2">Version 1.1</p>
    <p class="mt-1 bg-linear-to-r from-white to-amber-3 bg-clip-text text-3xl font-black text-transparent">Variant groups are here</p>
    <p class="mt-2 text-sm text-indigo-1">Write hover:(bg-blue-7 shadow-lg) once, not twice.</p>
  </div>
</div>
```

```html
<div class="bg-linear-to-br from-indigo-6 to-violet-8 p-6">
  <div class="bg-white/10 p-5">
    <p class="bg-linear-to-r from-white to-amber-3 bg-clip-text text-transparent">…</p>
  </div>
</div>
```

- `bg-linear-to-br from-indigo-6 to-violet-8` fades the banner from indigo at the top left to violet at the bottom right.
- `bg-white/10` is white at 10%: on the dark gradient, it makes a gently lighter panel.
- `bg-clip-text text-transparent` paints a white-to-amber gradient inside the heading's letters.
