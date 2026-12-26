---
title: Spacing
description: Padding, margin and the space between children, on Kbach's 4px spacing scale, with negative and arbitrary values.
---

Spacing is what makes a design feel calm instead of crowded. There are two kinds:

- **Padding** is space **inside** a box, between its edge and its content. It makes a button bigger to click, and keeps a card's text away from its border.
- **Margin** is space **outside** a box, pushing its neighbors away.

```html
<button class="px-4 py-2">Save</button>
```

Read it as: 16px of padding on the left and the right (`px-4`), and 8px on the top and the bottom (`py-2`).

## The spacing scale {#scale}

Spacing numbers count in **steps of 4px**. Multiply the number by 4 to get the size:

| Class | Size |
| :-- | :-- |
| `p-0` | 0 |
| `p-px` | 1px |
| `p-0.5` | 2px |
| `p-1` | 4px |
| `p-2` | 8px |
| `p-4` | 16px |
| `p-6` | 24px |
| `p-8` | 32px |

Using one scale everywhere is what makes a page look tidy: every gap is a multiple of 4px, so things line up without you measuring. The same numbers work for margin, gap, width, height and position, so `w-4` is 16px too.

When the scale doesn't have what you need, write the value in brackets: `p-[5px]`, `mt-[2.5rem]`.

For space that grows with the screen (`p-fluid-16`), or that stays clear of a phone's notch and home bar (`pb-safe-or-4`), see [Fluid sizes & safe areas](/fluid-sizes).

## Which side? {#sides}

The letters after `p` (or `m`) say which side gets the space:

| Class | Sides |
| :-- | :-- |
| `p-4` | All four |
| `px-4` | Left and right (the **x** axis, across) |
| `py-4` | Top and bottom (the **y** axis, up and down) |
| `pt-4`, `pr-4`, `pb-4`, `pl-4` | Just the top, right, bottom or left |
| `ps-4`, `pe-4` | The start and end of a line, which swap in right-to-left languages |

## Padding

::classes p-0 p-px p-0.5 p-1 p-1.5 p-2 p-3 p-4 p-6 p-8 p-12 p-16 p-24 px-4 py-2 pt-4 pr-4 pb-4 pl-4 ps-4 pe-4 p-[5px]

The light box is the padding, and the dark one is the content:

```preview
<div class="flex flex-wrap items-start gap-4 font-mono text-xs">
  <div class="rounded-lg bg-sky-2 p-2 dark:bg-sky-10"><div class="rounded bg-sky-6 px-2 py-1 text-white">p-2</div></div>
  <div class="rounded-lg bg-sky-2 p-4 dark:bg-sky-10"><div class="rounded bg-sky-6 px-2 py-1 text-white">p-4</div></div>
  <div class="rounded-lg bg-sky-2 p-8 dark:bg-sky-10"><div class="rounded bg-sky-6 px-2 py-1 text-white">p-8</div></div>
  <div class="rounded-lg bg-violet-2 px-8 py-2 dark:bg-violet-10"><div class="rounded bg-violet-6 px-2 py-1 text-white">px-8 py-2</div></div>
  <div class="rounded-lg bg-pink-2 pt-8 pl-6 dark:bg-pink-10"><div class="rounded bg-pink-6 px-2 py-1 text-white">pt-8 pl-6</div></div>
</div>
```

A good rule of thumb for buttons is about twice as much padding at the sides as above and below: `px-4 py-2`, `px-6 py-3`.

## Margin

Margin pushes **neighbors** away. `mt-4` puts 16px between a box and whatever is above it.

Two margin tricks are worth knowing:

- `mx-auto` centers a box that has a width: the left and right margins share out the space that's left. `max-w-md mx-auto` is how you center a card or a form.
- A minus sign pulls the box the **other** way, so it overlaps its neighbor: `-mt-4` moves it up 16px.

::classes m-0 m-px m-1 m-2 m-4 m-8 m-auto mx-auto my-4 mt-8 mr-2 mb-4 ml-2 ms-2 me-2 -mt-4 -mx-2 m-[3px]

```preview
<div class="space-y-3 rounded-xl bg-gray-1 p-3 dark:bg-gray-9">
  <div class="mx-auto w-48 rounded-lg bg-sky-6 py-2 text-center text-sm font-medium text-white">mx-auto</div>
  <div class="ml-12 w-48 rounded-lg bg-violet-6 py-2 text-center text-sm font-medium text-white">ml-12</div>
  <div class="relative z-10 -mt-1 ml-24 w-48 rounded-lg bg-pink-6 py-2 text-center text-sm font-medium text-white shadow-lg">-mt-1 overlaps</div>
</div>
```

`ml-auto` on one child of a flex row pushes it, and everything after it, to the far right. It's handy for a "Log out" button at the end of a nav bar.

## Padding or margin? {#padding-or-margin}

If you're not sure which one you want, ask whether the space should have the box's **background**:

- Padding is inside, so it's colored with the box's background and counts as part of the box (you can click it, on a button).
- Margin is outside and always see-through.

To space out the children of a flex or grid parent, use neither: put `gap-*` on the parent (see [Flexbox and grid](/flexbox-grid#gap)). One class on the parent beats a margin on every child.

## Space between

`space-y-*` adds the same space between every child in a column, and `space-x-*` in a row. Put it on the **parent**: it gives each child after the first a margin, so there's no extra space before the first child or after the last.

In a flex or grid parent, `gap-*` does the same job more cleanly. `space-*` is for when the parent isn't flex or grid, like a plain stack of paragraphs.

::classes space-x-0 space-x-2 space-x-4 space-x-8 space-y-0 space-y-2 space-y-4 space-y-8 -space-x-2 space-x-reverse space-y-reverse

```preview
<div class="grid gap-8 sm:grid-cols-2">
  <div class="space-y-2">
    <div class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-medium text-white">space-y-2</div>
    <div class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-medium text-white">second</div>
    <div class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-medium text-white">third</div>
  </div>
  <div class="flex -space-x-3">
    <div class="grid size-12 place-items-center rounded-full bg-amber-5 font-semibold text-white ring-4 ring-white dark:ring-gray-10">A</div>
    <div class="grid size-12 place-items-center rounded-full bg-emerald-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">B</div>
    <div class="grid size-12 place-items-center rounded-full bg-violet-6 font-semibold text-white ring-4 ring-white dark:ring-gray-10">C</div>
    <div class="grid size-12 place-items-center rounded-full bg-gray-7 text-sm font-semibold text-white ring-4 ring-white dark:ring-gray-10">+9</div>
  </div>
</div>
```

The avatars on the right use `-space-x-3`, a negative space, so each one tucks 12px under the one before it.

## Putting it together {#putting-it-together}

A card where every gap comes from the spacing scale:

```preview
<div class="max-w-sm rounded-2xl bg-white p-6 shadow-lg ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <p class="text-xs font-semibold tracking-wide text-indigo-7 uppercase dark:text-indigo-4">Plan</p>
  <p class="mt-1 text-xl font-bold text-gray-12 dark:text-white">Pro</p>
  <ul class="mt-4 space-y-2 text-sm text-gray-8 dark:text-gray-3">
    <li>✓ Unlimited projects</li>
    <li>✓ Priority support</li>
  </ul>
  <button class="mt-6 w-full rounded-lg bg-indigo-6 px-4 py-2 font-semibold text-white">Upgrade</button>
</div>
```

```html
<div class="p-6 …">
  <p>Plan</p>
  <p class="mt-1 …">Pro</p>
  <ul class="mt-4 space-y-2 …">…</ul>
  <button class="mt-6 px-4 py-2 …">Upgrade</button>
</div>
```

- `p-6` keeps everything 24px in from the card's edge.
- `mt-1`, `mt-4` and `mt-6` grow with how separate the parts are: the title sits close to its label, and the button is set further apart.
- `space-y-2` spaces the list items, and `px-4 py-2` makes the button comfortable to press.

## Your own scale

The spacing scale comes from the theme, so a project can add its own steps, like a `gutter` size used all over the site. See [Spacing scale](/spacing-scale).
