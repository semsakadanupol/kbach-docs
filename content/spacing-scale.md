---
title: Spacing scale
nav: Spacing scale
description: Every number is already a step on the spacing scale. Add named steps, or change what a number means, with extend.spacing.
---

Padding, margin, gaps, widths and heights all use one ruler, the **spacing scale**. Learn how it counts, and you can size anything without looking up a table. This page also shows how to add sizes of your own.

## How the scale counts {#the-built-in-scale}

The number in a spacing class counts **steps of 4 pixels**:

| Class | Size | Why |
| :-- | :-- | :-- |
| `p-1` | 4px | 1 × 4 |
| `p-2` | 8px | 2 × 4 |
| `p-4` | 16px | 4 × 4 |
| `p-1.5` | 6px | 1.5 × 4 |
| `mt-10` | 40px | 10 × 4 |
| `w-128` | 512px | 128 × 4 |

Every number works, with nothing in the config: `p-13` is 52px, `gap-0.5` is 2px. The same ruler is used by padding (`p-*`), margin (`m-*`), gap (`gap-*`), width and height (`w-*`, `h-*`), position (`top-*`), translate and more. See [Spacing](/spacing) and [Sizing](/sizing) for each class.

```preview
<div class="flex flex-wrap items-end gap-4">
  <div class="flex flex-col items-center gap-1"><div class="size-2 rounded bg-gold"></div><code class="text-xs">size-2</code></div>
  <div class="flex flex-col items-center gap-1"><div class="size-4 rounded bg-gold"></div><code class="text-xs">size-4</code></div>
  <div class="flex flex-col items-center gap-1"><div class="size-8 rounded bg-gold"></div><code class="text-xs">size-8</code></div>
  <div class="flex flex-col items-center gap-1"><div class="size-12 rounded bg-gold"></div><code class="text-xs">size-12</code></div>
  <div class="flex flex-col items-center gap-1"><div class="size-16 rounded bg-gold"></div><code class="text-xs">size-16</code></div>
</div>
```

## Add a named size {#add-a-named-step}

When a size has a meaning in your design, the space between page sections, the height of your header, give it a name instead of remembering a number. Sizes are in pixels:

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

Now every spacing class accepts the names:

```html
<main class="px-gutter pt-header">…</main>  <!-- 24px on the sides, 72px on top -->
<div class="flex gap-gutter">…</div>         <!-- 24px between items -->
<header class="h-header">…</header>          <!-- 72px tall -->
```

If the gutter changes to 32px later, you change one number in the config, and every `px-gutter`, `gap-gutter` and `m-gutter` follows. The names work on the web and on React Native.

## Change a number {#change-a-number}

A number in `extend.spacing` replaces its 4px step:

```js title="kbach.config.js"
extend: {
  spacing: { 4: 20 },
},
```

Now `p-4` is 20px instead of 16px. Every other number keeps its 4px step. This is rarely needed; a named size is usually clearer.

## theme.spacing {#theme-spacing}

`theme.spacing` replaces the named sizes instead of adding to them. The numbers keep working either way: `p-4` is still 16px, since every number is a 4px step.

## One-off sizes {#one-off-sizes}

For a size used once, skip the config and put the value in square brackets: `p-[18px]`, `mt-[2.5rem]`, `w-[calc(100%-2rem)]`. See [Arbitrary values](/utility-classes#arbitrary-values).

## Try it {#try-it}

In the [Playground](/playground), open `kbach.config.js` and add `extend: { spacing: { gutter: 24 } }`. Give a box `p-gutter bg-blue-2`, then change `24` to `48` and watch the padding grow.

## Common mistakes {#common-mistakes}

- **Values in rem or with "px".** The config takes plain numbers of pixels: `gutter: 24`, not `'24px'` or `'1.5rem'`.
- **Adding numbers that already exist.** `13: 52` does nothing new: `p-13` is already 52px.
- **Expecting a value in brackets to count steps.** `p-[4]` isn't 16px; brackets take a CSS value with its unit, `p-[16px]`.

## Recap {#recap}

- A spacing number counts 4px steps: `p-4` is 16px, and every number works.
- `extend.spacing: { gutter: 24 }` adds `p-gutter`, `gap-gutter`, `h-gutter` and the rest, in pixels.
- A number in `extend.spacing` changes that number's size.
- One-off sizes go in brackets: `p-[18px]`.
