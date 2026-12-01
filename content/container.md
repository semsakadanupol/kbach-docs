---
title: Container
description: The container class keeps content as wide as the current breakpoint. Center it and give it side padding with extend.container.
---

On a very wide screen, a line of text that runs the whole width is hard to read, and a page that touches both edges looks unfinished. The `container` class solves both: it keeps your content to a sensible width for the screen it's on. This page shows what it does and how to set it up once for your whole site.

## What container does {#what-container-does}

`container` is full width on a phone. From each [breakpoint](/screens) up, its `max-width` becomes that breakpoint's width:

| Screen | `container` is at most |
| :-- | :-- |
| under 640px | the full width |
| from 640px (`sm`) | 640px |
| from 768px (`md`) | 768px |
| from 1024px (`lg`) | 1024px |
| from 1280px (`xl`) | 1280px |
| from 1536px (`2xl`) | 1536px |

So the content grows with the screen, in steps, and stops getting wider at 1536px. With your own [screens](/screens), it follows them.

```html
<main class="container">…</main>
```

## Center it and add padding {#center-and-padding}

On its own, `container` sits at the left and its content touches the edges. Almost every site wants it centered, with some space on the sides. Set that up once in the config:

```js title="kbach.config.js"
export default {
  extend: {
    container: {
      center: true,    // margin-left and margin-right: auto
      padding: '2rem', // padding-left and padding-right
    },
  },
};
```

Now every `container` on every page is centered, with 2rem of space on each side. `padding` takes any CSS length (`'16px'`, `'1.5rem'`), as a string with its unit.

## Without the config {#without-the-config}

For one container, or to make one different, add the classes yourself: `container mx-auto px-6`. `mx-auto` centers it and `px-6` gives 24px on each side.

```html
<main class="container mx-auto px-6">…</main>
```

## On React Native {#on-react-native}

`container` is full width, with its centering and padding from the config. The `max-width` steps are web only: in a phone app, the screen is the width.

## Try it {#try-it}

In the [Playground](/playground), wrap some text in `<main class="container bg-blue-1">`, then add `extend: { container: { center: true, padding: '2rem' } }` to `kbach.config.js`. Make the preview wider and narrower, and watch the box step between the breakpoint widths.

## Common mistakes {#common-mistakes}

- **Expecting it to center by itself.** Without `center: true` (or `mx-auto`), it sits at the left.
- **A number for padding.** `padding: 32` isn't a CSS length, and the container then loses its own rule, centering included. Write a string with a unit: `'2rem'` or `'32px'`.

## Recap {#recap}

- `container` is full width, with a `max-width` that steps up at each breakpoint.
- `extend.container: { center: true, padding: '2rem' }` centers every container and pads its sides.
- For a one-off, `container mx-auto px-6` does the same with classes.
