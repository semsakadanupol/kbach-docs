---
title: Borders
description: Border radius, width, color and style, outlines, and dividers between children.
---

A border is a line around a box. Rounded corners, the line itself and an outline around it are what make a box look like a card, a button or a field.

```html
<div class="rounded-xl border border-gray-3 p-4">A card</div>
```

Read it as: rounded corners, a 1px line all the way round, in light gray (`gray-3`).

Kbach's reset makes every element ready for a border: it's solid, in the text color, and 0px wide. So you only add the width (`border`) and, usually, a color (`border-gray-3`). You don't need `border-solid`.

## Border radius

Rounds the corners. It works on any box, with or without a border line, so a colored box or a photo can have round corners too.

| Class | Corner radius |
| :-- | :-- |
| `rounded-sm` | 4px, barely round |
| `rounded-md` | 6px |
| `rounded-lg` | 8px, the usual choice for buttons and fields |
| `rounded-xl` | 12px |
| `rounded-2xl` | 16px, soft, good for cards |
| `rounded-full` | completely round: a pill, or a circle on a square |

To round only some corners, add a side or a corner: `rounded-t-lg` rounds the top two, and `rounded-tl-lg` just the top left. `rounded-s-*` and `rounded-e-*` follow the writing direction.

::classes rounded-none rounded-xs rounded-sm rounded rounded-md rounded-lg rounded-xl rounded-2xl rounded-3xl rounded-4xl rounded-full rounded-t-lg rounded-r-lg rounded-b-lg rounded-l-lg rounded-tl-lg rounded-br-lg rounded-s-lg rounded-e-lg rounded-[12px]

```preview
<div class="flex flex-wrap gap-4 font-mono text-xs text-white">
  <div class="grid size-20 place-items-center rounded-sm bg-sky-6">sm</div>
  <div class="grid size-20 place-items-center rounded-lg bg-sky-6">lg</div>
  <div class="grid size-20 place-items-center rounded-2xl bg-sky-6">2xl</div>
  <div class="grid size-20 place-items-center rounded-full bg-sky-6">full</div>
  <div class="grid size-20 place-items-center rounded-t-2xl bg-violet-6">t-2xl</div>
  <div class="grid size-20 place-items-center rounded-tl-3xl rounded-br-3xl bg-pink-6">tl br</div>
</div>
```

Pick one or two radii for your whole design and stick to them. Buttons at `rounded-lg` and cards at `rounded-2xl` look like they belong together.

## Corner shape {#corner-shape}

`rounded-*` says how big a corner is, and `corner-*` what it looks like. The most useful is `corner-squircle`, the soft, almost square corner of phone app icons. Without a `rounded-*` there's nothing to shape.

```preview
<div class="flex flex-wrap gap-4 font-mono text-xs text-white">
  <div class="grid size-20 place-items-center rounded-3xl bg-sky-6">round</div>
  <div class="grid size-20 place-items-center rounded-3xl corner-squircle bg-sky-6">squircle</div>
  <div class="grid size-20 place-items-center rounded-3xl corner-bevel bg-violet-6">bevel</div>
  <div class="grid size-20 place-items-center rounded-3xl corner-scoop bg-violet-6">scoop</div>
  <div class="grid size-20 place-items-center rounded-3xl corner-notch bg-pink-6">notch</div>
  <div class="grid size-20 place-items-center rounded-3xl corner-t-bevel bg-pink-6">t-bevel</div>
</div>
```

A side or a corner works as in `rounded-*`: `corner-t-bevel`, `corner-br-notch`. The border and the shadow follow the shape.

Chrome and Edge draw these. Other browsers show ordinary round corners, so use them as a nice extra. For a shape every browser cuts, see [Clip to a shape](/effects#clip). Web only.

::classes corner-round corner-squircle corner-bevel corner-scoop corner-notch corner-square corner-t-squircle corner-b-bevel corner-tl-scoop corner-br-notch corner-[superellipse(1.5)]

## Border width

How thick the line is. A bare `border` is 1px, the usual choice. Numbers are pixels: `border-2` is 2px and `border-4` 4px. (Unlike spacing, they aren't multiplied by 4.)

To draw only some sides, add a side: `border-b` is a line along the bottom only, `border-x` on the left and right.

::classes border-0 border border-2 border-4 border-8 border-x border-y border-t border-r border-b border-l border-s border-e border-t-4 border-[3px]

```preview
<div class="flex flex-wrap gap-4 font-mono text-xs text-gray-12 dark:text-white">
  <div class="grid size-20 place-items-center rounded-lg border border-sky-6">border</div>
  <div class="grid size-20 place-items-center rounded-lg border-2 border-sky-6">border-2</div>
  <div class="grid size-20 place-items-center rounded-lg border-4 border-sky-6">border-4</div>
  <div class="grid size-20 place-items-center rounded-lg border-b-4 border-sky-6 bg-gray-1 dark:bg-gray-9">border-b-4</div>
</div>
```

## Border color

`border-` and a color from the palette. Without one, the line is the color of the text, which is usually too dark: for a quiet line on a white page, `border-gray-3` is a good start, and `dark:border-gray-8` in dark mode.

A slash makes it see-through (`border-black/10`), and `border-t-*`, `border-x-*` and the others color one side.

::classes border-gray-3 border-sky-6 border-sky-6/50 border-transparent border-current border-black border-white border-x-sky-6 border-t-pink-6

`border-transparent` is handy for a hover effect: give the box an invisible border from the start, then color it on hover, and nothing moves when the line appears.

## Border style

The line is solid by default. `border-dashed` and `border-dotted` suit a drop zone for files, or an empty slot that something can go in.

::classes border-solid border-dashed border-dotted border-double border-hidden border-none

```preview
<div class="flex flex-wrap gap-4 font-mono text-xs text-gray-12 dark:text-white">
  <div class="grid h-16 w-28 place-items-center rounded-lg border-2 border-solid border-sky-6">solid</div>
  <div class="grid h-16 w-28 place-items-center rounded-lg border-2 border-dashed border-sky-6">dashed</div>
  <div class="grid h-16 w-28 place-items-center rounded-lg border-2 border-dotted border-sky-6">dotted</div>
  <div class="grid h-16 w-28 place-items-center rounded-lg border-4 border-double border-sky-6">double</div>
</div>
```

## Divide

Draws a line **between** the children of a box, but not before the first or after the last. It goes on the **parent**. `divide-y` is for a column of rows, like a list of settings, and `divide-x` for a row. The line takes `divide-*` colors, width and style, the same as a border.

::classes divide-x divide-y divide-x-2 divide-y-4 divide-x-reverse divide-y-reverse divide-gray-3 divide-sky-6 divide-dashed divide-dotted

```preview
<ul class="max-w-sm divide-y divide-gray-3 rounded-xl border border-gray-3 dark:(divide-gray-8 border-gray-8)">
  <li class="flex items-center justify-between px-4 py-3 text-sm"><span class="font-medium text-gray-12 dark:text-white">@kbach/react</span><span class="text-gray-7 dark:text-gray-4">web</span></li>
  <li class="flex items-center justify-between px-4 py-3 text-sm"><span class="font-medium text-gray-12 dark:text-white">@kbach/react-native</span><span class="text-gray-7 dark:text-gray-4">native</span></li>
  <li class="flex items-center justify-between px-4 py-3 text-sm"><span class="font-medium text-gray-12 dark:text-white">@kbach/browser</span><span class="text-gray-7 dark:text-gray-4">HTML</span></li>
</ul>
```

One `divide-y` on the list draws the two lines between its three items.

## Outline width, color and style

An outline is a second line, drawn **outside** the border. Unlike a border it takes no space, so adding one never moves anything. That makes it right for a focus ring: the line that shows which button or field the keyboard is on.

Browsers draw their own focus outline. If you remove it, draw your own, or people using the keyboard can't see where they are. `outline-hidden` hides the outline but keeps it for Windows' high-contrast mode, which makes it a safer choice than `outline-none`.

::classes outline outline-0 outline-1 outline-2 outline-4 outline-sky-6 outline-solid outline-dashed outline-dotted outline-double outline-none outline-hidden

## Outline offset

The gap between the outline and the box. A small gap (`outline-offset-2`) makes a focus ring easy to see, even on a button that's the same color as the ring.

::classes outline-offset-0 outline-offset-1 outline-offset-2 outline-offset-4 -outline-offset-2

```preview
<div class="flex flex-wrap gap-6">
  <button class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-semibold text-white outline-2 outline-offset-2 outline-sky-6">outline-offset-2</button>
  <button class="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-12 outline-2 outline-dashed outline-offset-4 outline-violet-6 dark:(bg-gray-9 text-white)">dashed, offset-4</button>
  <button class="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-gray-12 shadow-sm ring-1 ring-gray-3 hover:bg-gray-1 focus-visible:(outline-2 outline-offset-2 outline-amber-5) dark:(bg-gray-9 text-white ring-gray-8)">Tab to me</button>
</div>
```

Click into the page and press Tab until you reach the last button: the amber ring shows only for the keyboard, thanks to `focus-visible:` (see [Hover, focus and states](/states)).

## Putting it together {#putting-it-together}

A text field with a quiet border that turns into a clear focus ring:

```preview
<label class="block max-w-sm">
  <span class="text-sm font-medium text-gray-12 dark:text-white">Email</span>
  <input class="mt-1 w-full rounded-lg border border-gray-3 bg-white px-3 py-2 text-sm text-gray-12 focus:(border-indigo-6 outline-2 outline-offset-2 outline-indigo-6) dark:(border-gray-8 bg-gray-10 text-white)" placeholder="you@example.com" />
</label>
```

```html
<input class="rounded-lg border border-gray-3 px-3 py-2
              focus:(border-indigo-6 outline-2 outline-offset-2 outline-indigo-6)" />
```

- `rounded-lg border border-gray-3` gives the field soft corners and a quiet 1px gray line.
- On focus, the border turns indigo, and a 2px indigo outline appears 2px outside it. The outline takes no space, so nothing jumps.
