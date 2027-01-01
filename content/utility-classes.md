---
title: Utility classes
description: How a class name is made. Learn this once, and you can guess most of them.
---

```preview mark="flex gap-4 p-4 size-12 text-sm"
<div class="flex max-w-sm items-center gap-4 rounded-xl bg-white p-4 shadow-md dark:bg-gray-10">
  <div class="size-12 shrink-0 rounded-full bg-sky-8"></div>
  <div>
    <p class="font-semibold text-gray-12 dark:text-white">New message</p>
    <p class="text-sm text-gray-8 dark:text-gray-3">Your bread is ready.</p>
  </div>
</div>
```

Most names are two parts: **what** it changes, and **how much**.

| Class | What | How much |
| :-- | :-- | :-- |
| `p-4` | Padding | 4 steps, 16px |
| `mt-2` | Margin, at the top | 2 steps, 8px |
| `size-12` | Width and height | 12 steps, 48px |
| `text-sm` | Text | Small |
| `bg-sky-8` | Background | Sky, shade 8 |
| `rounded-xl` | Corners | Extra large |

Some are one word: `flex`, `hidden`, `italic`. [Every class](/all-classes) is on one page, and you can search it.

## The letters {#how-a-class-name-is-built}

`p` is padding, `m` margin, `w` width, `h` height, and `bg` background. After `p` or `m` comes a side: `t` top, `r` right, `b` bottom, `l` left, `x` both sides, `y` top and bottom.

## The numbers {#the-spacing-scale}

One step is 4 pixels, everywhere: `p-4`, `gap-4`, `w-4` and `top-4` are all 16px. A minus goes in front: `-mt-2`.

Only lines count in pixels: `border-2` is 2px.

## An exact value {#arbitrary-values}

Put it in square brackets, with `_` for a space:

```html
<div class="w-[22rem] bg-[#c7a25d] grid-cols-[1fr_2fr]">…</div>
```

On the web it can be any CSS, like `w-[calc(100%-2rem)]`. For a CSS variable there's a shorter form: `p-(--gap)`.

Use brackets when you must match something exactly. If you use the same value a lot, [give it a name](/configuration).

### When Kbach can't tell {#type-hints}

`text-` can be a size or a color. Kbach sees that from the value, but not from a variable. So say which:

```html
<p class="text-(length:--title-size) text-(color:--title-color)">…</p>
```

You can write `color`, `length`, `image`, `url`, `position`, `size`, `number` or `percentage`.

## CSS that has no class {#arbitrary-properties}

Write all of it in brackets: `[mask-type:luminance]`. Web only.

## Which one wins {#important}

If two classes change the same thing, like `p-4 p-6`, keep one. Their order in your HTML doesn't decide it.

`!` makes a class win over everything: `p-4!`. It's for when you can't change the other style.

## Classes that work together {#combining-utilities-that-share-a-property}

These add up, in any order:

- `shadow-lg ring-2`
- `rotate-6 scale-110`
- `blur-sm brightness-110`
- `transition duration-300 ease-out`

## A lot of classes? {#long-lists}

It looks like a lot at first. It stays easy to change, because a class changes only the element that it's on. If you use the same list in many places, make a component, or give it a name with [Compose](/compose).
