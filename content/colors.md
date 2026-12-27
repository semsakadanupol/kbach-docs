---
title: Colors
description: 26 colors, each in 12 shades. Which shade to use for what, and how to make a color see-through.
---

`bg-blue-6` is a blue background, `text-gray-8` gray text, and `border-rose-4` a pink border. `1` is the lightest, and `12` the darkest.

## Every color {#the-palette}

Click one to copy its name:

::palette

## Which shade? {#choosing-a-shade}

```preview
<div class="grid gap-4 sm:grid-cols-2">
  <div class="rounded-xl border border-gray-3 bg-white p-5">
    <p class="font-semibold text-gray-12">Mango rice</p>
    <p class="mt-1 text-sm text-gray-8">Ready in twenty minutes.</p>
    <span class="mt-3 inline-block rounded-full bg-emerald-2 px-3 py-1 text-sm font-medium text-emerald-10">Open</span>
  </div>
  <div class="rounded-xl border border-gray-9 bg-gray-11 p-5">
    <p class="font-semibold text-white">Mango rice</p>
    <p class="mt-1 text-sm text-gray-4">Ready in twenty minutes.</p>
    <span class="mt-3 inline-block rounded-full bg-emerald-10 px-3 py-1 text-sm font-medium text-emerald-3">Open</span>
  </div>
</div>
```

| For | On a light page | On a dark page |
| :-- | :-- | :-- |
| Text | `11` or `12` | `white` or `1` |
| Softer text | `8` | `4` |
| A line | `3` or `4` | `8` or `9` |
| A soft background | `1` or `2` | `10` or `11` |
| A button with white text | `7` or `8` | `7` or `8` |

Not every color is equally dark. White text is easy to read on `indigo-6`, but on `sky` or `amber` it needs `8`. **Shade `8` is always dark enough,** under white text and as text on white.

> [!TIP] Use few colors
> One gray and one color are enough for most sites. Keep red, green and yellow for things that mean "wrong", "fine" and "careful".

## See-through {#opacity}

A slash and a number, from `0`, invisible, to `100`:

```preview mark="bg-violet-6/75 bg-violet-6/50 bg-violet-6/25"
<div class="flex flex-wrap gap-3">
  <div class="size-16 rounded-xl bg-violet-6"></div>
  <div class="size-16 rounded-xl bg-violet-6/75"></div>
  <div class="size-16 rounded-xl bg-violet-6/50"></div>
  <div class="size-16 rounded-xl bg-violet-6/25"></div>
</div>
```

It works with every color, yours too, and everywhere a color goes: `text-white/80`, `border-black/10`.

## Colors with one shade {#single-colors}

| Name | Color |
| :-- | :-- |
| `white` `black` | `#ffffff` `#000000` |
| `gold` `silver` `bronze` `copper` | `#d4af37` `#c0c0c0` `#cd7f32` `#b87333` |
| `coal` | `#1c1c1c` |
| `transparent` | None |
| `current` | The same as the text. Web only |
| `inherit` | The same as the parent's. Web only |
| `surface` | Nearly white, and nearly black in dark mode. Web only |

## Any other color {#any-other-color}

In brackets: `bg-[#c7a25d]`, or half see-through, `bg-[#c7a25d]/50`. For your brand's color, [give it a name](/theme-colors).

## Where a color goes {#where-colors-go}

After any of these: `bg-` `text-` `border-` `divide-` `outline-` `ring-` `shadow-` `decoration-` `accent-` `caret-` `fill-` `stroke-` `from-` `via-` `to-`

## In your code {#colors-in-javascript}

A chart needs a color, not a class. `useColors()` has them all:

```tsx
import { useColors } from '@kbach/react'; // or '@kbach/react-native'

const colors = useColors();
colors.blue[6]; // '#3b82f6'
colors.blue['6/50']; // half see-through
colors.get('brand'); // from your kbach.config.js
```
