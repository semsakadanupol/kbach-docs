---
title: Your colors
description: Give your own colors a name, make lighter ones from them, and let one color change by itself in dark mode.
---

```js title="kbach.config.js"
export default {
  extend: {
    colors: {
      brand: '#ff6b35',
    },
  },
};
```

`brand` now works wherever a color does: `bg-brand`, `text-brand`, `ring-brand`, `from-brand`. This site has a color of its own named `gold`:

```preview mark="bg-gold border-gold bg-gold/20"
<div class="flex flex-wrap gap-3 font-semibold">
  <span class="rounded-lg bg-gold px-4 py-2 text-black">bg-gold</span>
  <span class="rounded-lg border-2 border-gold px-4 py-2 text-gray-12 dark:text-gold">border-gold</span>
  <span class="rounded-lg bg-gold/20 px-4 py-2 text-gray-12 dark:text-gold">bg-gold/20</span>
</div>
```

You don't need a second color for a light version. [`/20`](/colors#opacity) makes any color see-through.

## Name a color for its job {#point-at-another-color}

A value can be another color's name:

```js title="kbach.config.js"
colors: {
  primary: 'blue-6',
  'primary-soft': 'primary/20',
},
```

If the design turns green, you change one line. A name has to be **above** the one that uses it.

## One color for light and dark {#colors-for-light-and-dark-mode}

Give a color two values, and it changes by itself. No `dark:` needed:

```preview mark="bg-card text-ink border-line"
<div class="max-w-sm rounded-xl border border-line bg-card p-5 text-ink">
  <p class="font-semibold">This card has no dark: classes.</p>
  <p class="mt-1 text-sm">Switch the theme at the top of the page.</p>
</div>
```

```js title="kbach.config.js"
colors: {
  card: 'white',
  ink: 'gray-12',
  brand: '#ff6b35', // not under dark, so it stays the same
  dark: {
    card: 'gray-10',
    ink: 'gray-1',
  },
},
```

`dark` is a group here, not a color. Each name in it must also be outside it.

For one color, there's a shorter way: `card: { light: '#ffffff', dark: '#243036' }`. Both ways work on the web, in plain HTML and on React Native.

### What it makes {#how-they-work-on-the-web}

On the web, such a color is a CSS variable: `bg-card` is `rgb(var(--kb-color-card))`, and only the variable changes. On a phone, the element gets the value for the mode it's in.

## In your code {#reading-theme-colors-in-code}

For a chart or a canvas, [`useColors()`](/colors#colors-in-javascript) has your colors too: `useColors().get('brand')`.

## If it doesn't work {#common-mistakes}

- **`primary: 'blue-500'`** isn't a color in Kbach. Use [a shade from 1 to 12](/colors#the-palette).
- **`theme.colors`** in place of `extend.colors` [removes every built-in color](/configuration#theme-or-extend).
