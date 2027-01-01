---
title: Your screens
nav: Your screens
description: Add a screen size of your own, or move a built-in one.
---

```js title="kbach.config.js"
export default {
  extend: {
    screens: {
      tablet: 900,
      '3xl': 1920,
      md: 800,
    },
  },
};
```

```html
<nav class="hidden tablet:flex">…</nav>
```

`tablet:` now means "from 900px", and `max-tablet:` "below 900px". `3xl:` is new too, and `md:` starts at 800px, not 768px.

How they work, and the five that are built in, is on [Responsive design](/responsive-design#screen-size).

## Do you need one? {#one-off-widths}

Add one when your layout breaks at a width between two of the built-in ones, on many pages. For one place, `min-[900px]:flex` is enough.

## On React Native {#on-react-native}

Your screens work there too, by the width of the app's window. Turn the phone or open a foldable, and the classes follow.

An open foldable is about as wide as a small tablet, so `md:` is often all you need. [Foldable phones](/react-native#foldables) has the sizes.

## If it doesn't work {#common-mistakes}

Write a plain number of pixels, `tablet: 900`, and quotes around a name that starts with a digit.
