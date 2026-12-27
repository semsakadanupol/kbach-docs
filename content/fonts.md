---
title: Your fonts
description: Use your own font for headings, for all the text, or both.
---

```preview mark="font-display"
<p class="font-display text-4xl font-semibold text-gray-12 dark:text-white">Coffee and mango</p>
```

This site calls its heading font `display`, and that makes the class `font-display`. It takes two steps.

## 1. Load the font {#load-the-font-files}

Kbach doesn't download fonts. Do it in the usual way:

- **Google Fonts:** the `<link>` it gives you, in your page's `<head>`.
- **Next.js:** `next/font`.
- **A font file:** `@font-face` in your CSS.
- **Expo:** `expo-font`.

## 2. Give it a name {#name-a-font-stack}

```js title="kbach.config.js"
export default {
  extend: {
    fontFamily: {
      display: '"Fraunces", Georgia, serif',
      sans: '"Inter", system-ui, sans-serif',
    },
  },
};
```

`display` is a new class, `font-display`. `sans` replaces the font of `font-sans`.

The value is a list. The browser takes the first one it has, so end with `serif`, `sans-serif` or `monospace`, which every device has.

## For the whole page {#use-it}

Put it on the outermost element once: `<body class="font-sans">`. Everything inside gets it.

The three built-in fonts are on [Text](/typography#font-family).

## On React Native {#on-react-native}

A phone uses only the **first** name in the list, and it must be the name you loaded the font with. The rest does no harm, so the same config works for both.

A `Text` doesn't get its font from the `View` around it. Put the class on each `Text`.

## If it doesn't work {#common-mistakes}

If the text looks plain, the font isn't loaded, and you see the next one in the list. Also check the quotes: `'"Cal Sans", sans-serif'` needs both kinds.
