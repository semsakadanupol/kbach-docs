---
title: Container
description: Keep a page's content from getting too wide on a big screen, and set its padding once for every page.
---

```js title="kbach.config.js"
export default {
  extend: {
    container: {
      center: true,
      padding: '1.5rem',
    },
  },
};
```

```html
<main class="container">…</main>
```

`container` is as wide as the screen on a phone, and never wider than 1536px. With these settings it's also in the middle, with 24px on each side.

## How wide it gets {#what-container-does}

It grows in steps, one for each [screen size](/responsive-design#screen-size):

| On a screen from | It's at most |
| :-- | :-- |
| 640px | 640px |
| 768px | 768px |
| 1024px | 1024px |
| 1280px | 1280px |
| 1536px | 1536px |

With [your own screens](/screens), it follows those.

## Without settings {#without-the-config}

`container mx-auto px-6` does the same for one element.

Many sites don't need `container` at all: `mx-auto max-w-5xl px-6` grows smoothly, with no steps. See [Sizing](/sizing#min-and-max-width).

## On React Native {#on-react-native}

It's the full width, with your `center` and `padding`. There are no steps.

## If it doesn't work {#common-mistakes}

`padding` needs a unit, in quotes: `'2rem'`, not `32`.
