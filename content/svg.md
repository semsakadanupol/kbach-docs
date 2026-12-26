---
title: SVG
description: Fill, stroke color and stroke width for SVG icons and shapes.
---

Most icons on the web are **SVG**: little drawings made of shapes, written as code, that stay sharp at any size. You size them like any box (`size-6`), and you color them with the classes on this page. An SVG shape has two parts you can color:

- the **fill**, the inside of the shape;
- the **stroke**, the line around its edge.

```html
<svg class="size-6 fill-current text-gray-7 hover:text-amber-5" viewBox="0 0 24 24">…</svg>
```

Read it as: a 24px icon, filled with the current text color, which is gray, and amber when you point at it.

Kbach has its own [icons](/icons), sized and colored with these classes. On React Native, an icon is drawn by `react-native-svg`, with its own `color` and `fill` props, so these classes are for the web.

## Fill

The color inside a shape. You can use any palette color, like `fill-sky-6`, but the one to remember is `fill-current`: it fills the icon with the **text color**. Then you color the icon with `text-*` like text, and it follows `hover:`, `dark:` and its parent's color without any extra work.

`fill-none` leaves the inside empty, for an outline icon.

::classes fill-none fill-current fill-sky-6 fill-sky-6/50 fill-black fill-white

```preview
<div class="flex items-center gap-6">
  <svg viewBox="0 0 24 24" class="size-10 fill-sky-6"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9z"/></svg>
  <svg viewBox="0 0 24 24" class="size-10 fill-pink-6/50"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9z"/></svg>
  <button class="text-gray-6 transition-colors hover:text-amber-5"><svg viewBox="0 0 24 24" class="size-10 fill-current"><path d="M12 2 15 9l7 .5-5.5 4.5L18 21l-6-3.8L6 21l1.5-7L2 9.5 9 9z"/></svg></button>
</div>
```

The third star is `fill-current` inside a button with `text-gray-6 hover:text-amber-5`. Point at it: the star changes color, because it follows the button's text color.

## Stroke

The color of a shape's outline. Line icons (the kind drawn with thin strokes and no fill) are colored with `stroke-current`, which uses the text color, for the same reasons as `fill-current`.

::classes stroke-none stroke-current stroke-sky-6 stroke-black stroke-white

## Stroke width

How thick the outline is. The numbers are in the drawing's own units, not pixels, so the line grows and shrinks with the icon: `stroke-2` on a 24-unit icon stays in proportion whether it's drawn at 16px or 64px. Brackets take any value, like `stroke-[1.5]`.

::classes stroke-0 stroke-1 stroke-2 stroke-[1.5] stroke-[3]

```preview
<div class="flex items-center gap-6 text-sky-6">
  <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" class="size-10 stroke-current stroke-1"><path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="9"/></svg>
  <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" class="size-10 stroke-current stroke-[1.5]"><path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="9"/></svg>
  <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" class="size-10 stroke-current stroke-2"><path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="9"/></svg>
  <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" class="size-10 stroke-current stroke-[3]"><path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="9"/></svg>
</div>
```

`stroke-1`, `stroke-[1.5]`, `stroke-2` and `stroke-[3]`.

## Putting it together {#putting-it-together}

An icon button where the icon follows the button's color, in every state:

```preview
<button class="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-8 transition-colors hover:(bg-rose-1 text-rose-7) dark:(text-gray-3 hover:(bg-rose-10 text-rose-3))">
  <svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" class="size-5 stroke-current stroke-2"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z"/></svg>
  Like
</button>
```

```html
<button class="text-gray-8 hover:(bg-rose-1 text-rose-7) …">
  <svg class="size-5 stroke-current stroke-2" fill="none">…</svg>
  Like
</button>
```

- The icon has `stroke-current`, so it's drawn in the button's text color.
- `hover:text-rose-7` changes the text color, and the label and the heart turn rose together. There's no separate class for the icon.
- `size-5` keeps the icon at 20px, next to the 14px label.
