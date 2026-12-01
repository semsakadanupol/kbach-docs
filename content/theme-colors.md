---
title: Theme colors
description: Add your own colors with extend.colors. Point at palette colors, add opacity, and give one color a light and a dark value.
---

Kbach comes with 26 color families, each with 12 shades from light (`1`) to dark (`12`): `bg-blue-6`, `text-gray-11`, `border-rose-3` (see [Colors](/colors)). Your design probably has a few colors of its own too, a brand color for buttons, a background for cards. This page teaches you to add them, so they work exactly like the built-in ones.

## Step 1: add a color {#add-a-color}

Give the color a name and a value in `extend.colors`:

```js title="kbach.config.js"
export default {
  extend: {
    colors: {
      brand: '#ff6b35',
    },
  },
};
```

The name is up to you: `brand`, `primary`, `ocean`. Use letters, digits and hyphens, and write the class exactly as the name is spelled (`primarySoft` is `bg-primarySoft`). The value is any CSS color: `'#ff6b35'`, `'rgb(255 107 53)'`, `'hsl(16 100% 60%)'`.

## Step 2: use it with any color class {#use-it}

Every class that takes a color now takes `brand` too:

```html
<button class="bg-brand text-white">Background</button>
<p class="text-brand">Text</p>
<div class="border-2 border-brand">Border</div>
<input class="ring-2 ring-brand" />
<div class="bg-linear-to-r from-brand to-pink-5">Gradient</div>
<svg class="fill-brand stroke-brand">…</svg>
```

Here are the same classes with this site's own gold color (its config has `gold: '#c7a25d'`):

```preview
<div class="flex flex-wrap items-center gap-3">
  <span class="rounded-lg bg-gold px-4 py-2 font-semibold text-white">bg-gold</span>
  <span class="font-semibold text-gold">text-gold</span>
  <span class="rounded-lg border-2 border-gold px-4 py-2">border-gold</span>
  <span class="rounded-lg px-4 py-2 ring-2 ring-gold">ring-gold</span>
  <span class="rounded-lg bg-linear-to-r from-gold to-rose-5 px-4 py-2 font-semibold text-white">from-gold to-rose-5</span>
</div>
```

## Step 3: lighter versions with opacity {#opacity}

Add a slash and a number from 0 to 100 to any color class, and the color becomes see-through: `bg-brand/10` is brand at 10%, a soft tint behind text.

```preview
<div class="flex flex-wrap items-center gap-3">
  <span class="rounded-lg bg-gold/10 px-4 py-2 font-semibold text-gold">bg-gold/10</span>
  <span class="rounded-lg bg-gold/30 px-4 py-2 font-semibold text-gold">bg-gold/30</span>
  <span class="rounded-lg bg-gold/60 px-4 py-2 font-semibold text-white">bg-gold/60</span>
  <span class="rounded-lg bg-gold px-4 py-2 font-semibold text-white">bg-gold</span>
</div>
```

You don't add anything to the config for this: every color, built-in or yours, takes `/<number>`.

## Point at another color {#point-at-another-color}

A value can also be the name of a color, instead of a hex code. That's how you give a built-in color a name that says what it's for:

```js title="kbach.config.js"
colors: {
  brand: '#ff6b35',          // a color code
  primary: 'blue-6',         // a palette color, under a new name
  primarySoft: 'blue-6/20',  // …at 20% opacity
  brandSoft: 'brand/30',     // brand, defined above, at 30%
  danger: 'red',             // not a color name here, so it's the CSS color red
}
```

Now `bg-primary` is the same as `bg-blue-6`, and when the design changes to green, you change one line instead of every class.

- **Define a color before you point at it.** `brandSoft` works because `brand` is above it.
- **A value that isn't a color name is used as CSS as it is.** `'red'` above is CSS's `red`, not an error.

## Colors for light and dark mode {#colors-for-light-and-dark-mode}

Some colors should change with the theme: a page background that's white in light mode and almost black in dark mode. You could write `bg-white dark:bg-gray-12` on every element. A **mode-aware** color does it for you: it has one value per mode, and `bg-surface` switches by itself, with no `dark:` class.

There are two ways to write one.

**Per color,** when only a few colors switch. This form works on the web and in plain HTML, not on React Native:

```js title="kbach.config.js"
colors: {
  surface: { light: '#f9fafb', dark: '#111827' },
  tile: { light: 'gray-2', dark: 'gray-11' }, // palette colors work too
}
```

**As a group,** when most of them do. This form works everywhere, React Native included:

```js title="kbach.config.js"
colors: {
  surface: 'gray-2',
  card: 'white',
  brand: '#ff6b35', // not under dark, so it's the same in both modes
  dark: {
    surface: 'gray-11',
    card: 'gray-9',
  },
}
```

Here `dark` is a reserved word, not a color: it holds the dark value of colors named above it. A name under `dark` needs a matching name outside it; one without is skipped.

Switch this site between light and dark with the moon button in the header, and watch these change. `surface` is one that Kbach has built in; `card`, `ink` and `accent` are this site's own:

```preview
<div class="flex flex-wrap gap-3">
  <div class="rounded-xl bg-surface px-4 py-3 text-sm font-medium text-gray-11 ring-1 ring-gray-3 dark:(text-gray-2 ring-gray-9)">bg-surface, built in</div>
  <div class="rounded-xl border border-line bg-card px-4 py-3 text-sm font-medium text-ink">bg-card text-ink border-line</div>
  <div class="rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-ink">bg-accent text-accent-ink</div>
</div>
```

### How they work on the web {#how-they-work-on-the-web}

A mode-aware color becomes a CSS variable. `bg-surface` is `background-color: rgb(var(--kb-color-surface))`, and the generated CSS sets `--kb-color-surface` once for light mode and once for dark mode. Switching costs nothing: no re-render and no extra classes. Opacity works on them too, so `bg-surface/80` is fine.

### On React Native {#on-react-native}

On a phone, a mode-aware color becomes its light or dark value for the current color scheme each time the element renders. Use the grouped `dark` form there: React Native's config doesn't read the per-color `{ light, dark }` form yet.

## Reading theme colors in code {#reading-theme-colors-in-code}

Sometimes a color is needed in JavaScript, not in a class, for a chart or a canvas. `useColors()` gives you every color:

```tsx
import { useColors } from '@kbach/react';

function Chart() {
  const colors = useColors();
  colors.get('brand');   // '#ff6b35'
  colors.blue[6];        // a palette shade
  colors.surface;        // 'rgb(var(--kb-color-surface))' on the web
  // …
}
```

## Try it {#try-it}

Open the [Playground](/playground) in HTML mode, open its `kbach.config.js` tab, and add `extend: { colors: { brand: '#ff6b35' } }`. Then give an element `bg-brand`, `text-brand/60` and `border-brand`, and change the color code to watch them follow.

## Common mistakes {#common-mistakes}

- **Shades 50 to 950.** Kbach's shades run 1 to 12. `primary: 'blue-500'` isn't a color name, so it's used as CSS and does nothing; write `'blue-6'`.
- **A hyphen in an unquoted name.** `brand-dark: '#c2410c'` is a syntax error; write `'brand-dark': '#c2410c'`.
- **`theme.colors` instead of `extend.colors`.** It replaces the whole palette, so `bg-blue-6` and `text-white` stop working.
- **Pointing at a color defined later.** Move the color you point at above the one that points.

## Recap {#recap}

- `extend.colors: { brand: '#ff6b35' }` adds `bg-brand`, `text-brand`, `border-brand` and every other color class.
- `/<number>` makes any color see-through: `bg-brand/10`.
- A value can be another color's name, with or without opacity: `'blue-6'`, `'brand/30'`.
- A mode-aware color switches with the theme by itself: `{ light, dark }` per color, or a `dark: { … }` group (the form React Native reads).
