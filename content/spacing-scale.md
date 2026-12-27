---
title: Your sizes
nav: Your sizes
description: Give a size a name, and use it for padding, gaps, widths and heights.
---

```js title="kbach.config.js"
export default {
  extend: {
    spacing: {
      gutter: 24,
      header: 72,
    },
  },
};
```

```html
<header class="h-header px-gutter">…</header>
<main class="px-gutter">…</main>
```

The numbers are pixels. If the gutter should be 32px one day, you change it in one place.

You need a name only for a size that means something. Every plain number [already works](/spacing#scale), and `p-[18px]` is for a size you use once.

## Where a name works {#add-a-named-step}

Everywhere a number does: padding, margin, gap, width and height, `top-*` and the other sides, `translate-*`. On the web and on React Native.

## Change a number {#change-a-number}

`spacing: { 4: 20 }` makes `p-4` 20px. The other numbers stay as they are. A name is almost always clearer.

## If it doesn't work {#common-mistakes}

Write a plain number: `gutter: 24`, not `'24px'` or `'1.5rem'`.
