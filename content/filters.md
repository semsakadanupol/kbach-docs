---
title: Filters
description: Blur, brightness, contrast, drop shadow, grayscale, hue rotate, invert, saturate and sepia, on the box itself or on what's behind it.
---

Filters change how a box **looks** once it's drawn, like the filters in a photo app: blur it, make it gray, brighten it. They work on everything in the box, text and pictures included.

```html
<img class="grayscale hover:grayscale-0" src="team.jpg" />
```

Read it as: the photo is black and white, and turns to color when you point at it.

You can use several filters together: `blur-sm grayscale` blurs **and** grays. Each filter also has a `backdrop-` version, which filters whatever is **behind** a see-through box instead of the box itself. That's how "frosted glass" is made.

Filters are web only: they do nothing on React Native.

## Blur

Makes the box soft and out of focus. A big blur on a colorful shape makes a soft glow, which is a popular way to decorate the background of a page. To blur what's behind a box instead, see [backdrop filters](#backdrop-filters) below.

::classes blur-none blur-xs blur-sm blur-md blur-lg blur-xl blur-2xl blur-3xl blur-[2px]

```preview
<div class="flex flex-wrap gap-6 font-mono text-xs text-gray-7 dark:text-gray-4">
  <figure class="text-center"><div class="size-20 rounded-full bg-linear-to-br from-amber-4 to-rose-6"></div><figcaption class="mt-2">none</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-full bg-linear-to-br from-amber-4 to-rose-6 blur-xs"></div><figcaption class="mt-2">blur-xs</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-full bg-linear-to-br from-amber-4 to-rose-6 blur-sm"></div><figcaption class="mt-2">blur-sm</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-full bg-linear-to-br from-amber-4 to-rose-6 blur-md"></div><figcaption class="mt-2">blur-md</figcaption></figure>
</div>
```

## Brightness and contrast

The numbers are percentages, where 100 is unchanged:

- `brightness-50` is half as bright, and `brightness-125` a quarter brighter. `hover:brightness-110` is an easy hover effect for a picture or a colored button.
- `contrast-150` makes darks darker and lights lighter, and `contrast-50` washes the colors out.

::classes brightness-0 brightness-50 brightness-75 brightness-100 brightness-125 brightness-150 brightness-200 contrast-0 contrast-50 contrast-100 contrast-125 contrast-150 contrast-200

## Grayscale, sepia and invert

- `grayscale` turns the colors to grays, like a black and white photo.
- `sepia` gives an old-photo brown tint.
- `invert` swaps every color for its opposite, black for white.

A bare class goes all the way (100%), and a number goes part of the way: `grayscale-50` is half gray. `grayscale-0` takes the filter off again, which is how you undo one on hover.

::classes grayscale grayscale-0 grayscale-50 sepia sepia-0 sepia-50 invert invert-0 invert-20

## Saturate and hue rotate

- **Saturate** is how strong the colors are. `saturate-0` is gray, `saturate-100` is unchanged, and `saturate-200` twice as vivid.
- **Hue rotate** shifts every color around the color wheel, by an angle in degrees: `hue-rotate-90` turns blue toward pink and red toward green.

::classes saturate-0 saturate-50 saturate-100 saturate-150 saturate-200 hue-rotate-0 hue-rotate-15 hue-rotate-90 hue-rotate-180 -hue-rotate-60

```preview
<div class="flex flex-wrap gap-6 font-mono text-xs text-gray-7 dark:text-gray-4">
  <figure class="text-center"><div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 via-violet-5 to-pink-6"></div><figcaption class="mt-2">original</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 via-violet-5 to-pink-6 grayscale"></div><figcaption class="mt-2">grayscale</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 via-violet-5 to-pink-6 sepia"></div><figcaption class="mt-2">sepia</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 via-violet-5 to-pink-6 hue-rotate-90"></div><figcaption class="mt-2">hue-rotate-90</figcaption></figure>
  <figure class="text-center"><div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 via-violet-5 to-pink-6 saturate-200 brightness-110"></div><figcaption class="mt-2">saturate brightness</figcaption></figure>
</div>
```

## Drop shadow

A `shadow-*` class always draws a rectangle-shaped shadow (with rounded corners, if the box has them). `drop-shadow-*` follows the **shape of what's drawn** instead: the outline of an icon, a cut-out photo with a see-through background, or text.

::classes drop-shadow-xs drop-shadow-sm drop-shadow-md drop-shadow-lg drop-shadow-xl drop-shadow-2xl drop-shadow-none drop-shadow-sky-6

```preview
<div class="flex items-center gap-10">
  <svg viewBox="0 0 24 24" class="size-20 fill-amber-5 drop-shadow-lg"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9z"/></svg>
  <svg viewBox="0 0 24 24" class="size-20 fill-sky-5 drop-shadow-xl drop-shadow-sky-6"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9z"/></svg>
</div>
```

The shadow follows the star's points, not a square around it.

## Backdrop filters

Every filter has a `backdrop-` version, which works on what's **behind** the box instead of on the box. It needs a box you can see through, like `bg-white/20`, or there's nothing to see.

The favorite is `backdrop-blur-md`, for frosted glass: a see-through panel that blurs what's behind it, so its text stays readable over a busy background.

::classes backdrop-blur-sm backdrop-blur-md backdrop-blur-xl backdrop-brightness-50 backdrop-contrast-125 backdrop-grayscale backdrop-hue-rotate-90 backdrop-invert backdrop-opacity-50 backdrop-saturate-200 backdrop-sepia

```preview
<div class="relative h-48 overflow-hidden rounded-2xl bg-linear-to-br from-sky-5 via-violet-6 to-pink-6">
  <div class="absolute -top-6 -left-6 size-32 rounded-full bg-amber-4"></div>
  <div class="absolute right-10 bottom-4 size-24 rounded-full bg-emerald-4"></div>
  <div class="absolute inset-x-6 top-1/2 -translate-y-1/2 rounded-xl border border-white/30 bg-white/20 p-4 text-white backdrop-blur-md">
    <p class="font-semibold">backdrop-blur-md</p>
    <p class="text-sm text-white/80">The shapes behind this card are blurred.</p>
  </div>
</div>
```

```html
<div class="bg-white/20 backdrop-blur-md border border-white/30 …">…</div>
```

`bg-white/20` makes the card faintly white and see-through, `backdrop-blur-md` blurs the shapes behind it, and a `border-white/30` edge catches the light like the rim of a glass.

A sticky header with `bg-white/70 backdrop-blur` lets the page show through softly as it scrolls underneath.

## Removing filters

`filter-none` and `backdrop-filter-none` take off every filter at once, for example at a breakpoint: `blur-sm md:filter-none`.

::classes filter-none backdrop-filter-none

## Putting it together {#putting-it-together}

A row of team photos in gray that come to life when you point at one:

```preview
<div class="flex gap-4">
  <div class="size-20 rounded-2xl bg-linear-to-br from-amber-4 to-rose-6 grayscale transition hover:(grayscale-0 brightness-110)"></div>
  <div class="size-20 rounded-2xl bg-linear-to-br from-sky-4 to-indigo-6 grayscale transition hover:(grayscale-0 brightness-110)"></div>
  <div class="size-20 rounded-2xl bg-linear-to-br from-emerald-4 to-teal-7 grayscale transition hover:(grayscale-0 brightness-110)"></div>
</div>
```

```html
<img class="grayscale transition hover:(grayscale-0 brightness-110)" src="…" />
```

- `grayscale` takes the color out.
- `hover:(grayscale-0 brightness-110)` brings it back on hover, a little brighter. (The brackets group the two `hover:` classes; see [Variants](/variants).)
- `transition` fades the change in smoothly, instead of all at once.
