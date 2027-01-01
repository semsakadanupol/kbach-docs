---
title: Borders
description: Round the corners, draw a line around a box, and put lines between its children.
---

```preview mark="rounded-xl border border-gray-4 divide-y divide-gray-4"
<ul class="max-w-sm divide-y divide-gray-4 rounded-xl border border-gray-4 text-sm text-gray-12 dark:(divide-gray-8 border-gray-8 text-white)">
  <li class="px-4 py-3">Account</li>
  <li class="px-4 py-3">Notifications</li>
  <li class="px-4 py-3">Privacy</li>
</ul>
```

`rounded-xl` rounds the corners. `border` draws a 1px line, and `border-gray-4` colors it. `divide-y` puts a line between the children.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Round corners | `rounded-lg` |
| A circle or a pill | `rounded-full` |
| A quiet line around a card | `border border-gray-3` |
| A line on one side | `border-b` |
| Lines between rows | `divide-y divide-gray-3` |
| A box to drop files in | `border-2 border-dashed` |
| A focus ring that moves nothing | `outline-2 outline-offset-2` |

## Round corners {#border-radius}

```preview mark="rounded-sm rounded-lg rounded-2xl rounded-full rounded-t-2xl"
<div class="flex flex-wrap gap-3 text-xs font-medium text-white">
  <div class="grid size-18 place-items-center rounded-sm bg-sky-8">sm</div>
  <div class="grid size-18 place-items-center rounded-lg bg-sky-8">lg</div>
  <div class="grid size-18 place-items-center rounded-2xl bg-sky-8">2xl</div>
  <div class="grid size-18 place-items-center rounded-full bg-sky-8">full</div>
  <div class="grid size-18 place-items-center rounded-t-2xl bg-sky-8">t-2xl</div>
</div>
```

`rounded-lg` (8px) suits buttons and fields, and `rounded-2xl` (16px) cards. Pick two and use them everywhere.

A letter rounds one side (`rounded-t-lg`), and two letters one corner (`rounded-tl-lg`).

::classes rounded-none rounded-xs rounded-sm rounded rounded-md rounded-lg rounded-xl rounded-2xl rounded-3xl rounded-4xl rounded-full rounded-t-lg rounded-r-lg rounded-b-lg rounded-l-lg rounded-tl-lg rounded-br-lg rounded-tr-lg rounded-bl-lg rounded-s-lg rounded-e-lg rounded-ss-lg rounded-se-lg rounded-es-lg rounded-ee-lg rounded-[12px]

### Other corners {#corner-shape}

`corner-squircle` is the soft corner of an app icon. It shapes the corner that `rounded-*` gives:

```preview mark="corner-squircle corner-bevel corner-scoop corner-notch"
<div class="flex flex-wrap gap-3 text-xs font-medium text-white">
  <div class="grid size-18 place-items-center rounded-3xl corner-squircle bg-sky-8">squircle</div>
  <div class="grid size-18 place-items-center rounded-3xl corner-bevel bg-sky-8">bevel</div>
  <div class="grid size-18 place-items-center rounded-3xl corner-scoop bg-sky-8">scoop</div>
  <div class="grid size-18 place-items-center rounded-3xl corner-notch bg-sky-8">notch</div>
</div>
```

A browser that can't draw these shows round corners. For a shape every browser cuts, see [Clip to a shape](/effects#clip).

::classes corner-round corner-squircle corner-bevel corner-scoop corner-notch corner-square corner-t-squircle corner-b-bevel corner-tl-scoop corner-br-notch corner-l-round corner-r-round corner-tr-scoop corner-bl-scoop corner-[superellipse(1.5)]

## Width {#border-width}

`border` is 1px. Here the number is in pixels: `border-2` is 2px.

::classes border-0 border border-2 border-4 border-8 border-x border-y border-t border-r border-b border-l border-s border-e border-t-4 border-r-2 border-b-2 border-l-2 border-x-2 border-y-2 border-s-2 border-e-2 border-bs border-be border-[3px]

## Color {#border-color}

Without a color, the line takes the color of the text. On a white page, `border-gray-3` is a good quiet line, and `dark:border-gray-8` in the dark.

::classes border-gray-3 border-sky-6 border-sky-6/50 border-transparent border-current border-black border-white border-x-sky-6 border-t-pink-6

> [!TIP] A border that appears on hover
> Start with `border border-transparent` and color it on hover. Then nothing moves when the line shows.

## Dashed and dotted {#border-style}

```preview mark="border-dashed border-dotted border-double"
<div class="flex flex-wrap gap-3 text-xs font-medium text-gray-12 dark:text-white">
  <div class="grid h-16 w-24 place-items-center rounded-lg border-2 border-dashed border-sky-7">dashed</div>
  <div class="grid h-16 w-24 place-items-center rounded-lg border-2 border-dotted border-sky-7">dotted</div>
  <div class="grid h-16 w-24 place-items-center rounded-lg border-4 border-double border-sky-7">double</div>
</div>
```

Lines are solid already, so you don't need `border-solid`.

::classes border-solid border-dashed border-dotted border-double border-hidden border-none border-t-dashed border-r-dashed border-b-dashed border-l-dashed border-x-dashed border-y-dashed

## Lines between children {#divide}

`divide-y` goes on the parent of a column, and `divide-x` on the parent of a row. There's no line before the first child or after the last.

::classes divide-x divide-y divide-x-2 divide-y-4 divide-x-reverse divide-y-reverse divide-gray-3 divide-sky-6 divide-dashed divide-dotted

## Outline {#outline}

A second line, outside the border. It takes no space, so it can come and go without moving anything. That makes it right for showing where the keyboard is:

```preview mark="focus-visible:(outline-2 outline-offset-2 outline-sky-7)"
<button class="rounded-lg bg-sky-8 px-4 py-2 text-sm font-semibold text-white focus-visible:(outline-2 outline-offset-2 outline-sky-7)" type="button">Press Tab to reach me</button>
```

> [!WARNING]
> `outline-none` hides where the keyboard is. If you use it, show the focus another way.

::classes outline outline-0 outline-1 outline-2 outline-4 outline-sky-6 outline-solid outline-dashed outline-dotted outline-double outline-none outline-hidden outline-offset-0 outline-offset-1 outline-offset-2 outline-offset-4 -outline-offset-2

## Example: a text field {#putting-it-together}

```preview mark="rounded-lg border border-gray-4 focus:(border-indigo-6 outline-2 outline-indigo-6/30)"
<label class="block max-w-sm text-sm font-medium text-gray-12 dark:text-white">
  Email
  <input class="mt-1 block w-full rounded-lg border border-gray-4 bg-white px-3 py-2 focus:(border-indigo-6 outline-2 outline-indigo-6/30) dark:(border-gray-7 bg-gray-10)" placeholder="you@example.com" />
</label>
```
