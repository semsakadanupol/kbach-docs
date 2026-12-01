---
title: Fonts
description: Name your font stacks with extend.fontFamily and use them as font-<name>, or replace the built-in sans, serif and mono.
---

A font changes how a whole page feels. Kbach has three font classes built in, and this page teaches you to add your own, like a special font for headings.

## The built-in fonts {#the-built-in-fonts}

| Class | What you get |
| :-- | :-- |
| `font-sans` | The system's sans-serif font (the default look of most apps) |
| `font-serif` | A serif font, with small strokes at the letter ends, like a book |
| `font-mono` | A monospaced font, every letter the same width, for code |

```preview
<div class="flex flex-col gap-2 text-lg">
  <p class="font-sans">font-sans: The quick brown fox</p>
  <p class="font-serif">font-serif: The quick brown fox</p>
  <p class="font-mono">font-mono: The quick brown fox</p>
</div>
```

## What a font stack is {#what-a-font-stack-is}

A font setting is a **list of fonts**, called a stack, written as one string:

```js
'"Inter", ui-sans-serif, system-ui, sans-serif'
```

The browser uses the first font in the list that it has, and falls back to the next one if it doesn't. Put names with spaces in quotes (`"Cal Sans"`), and end with a generic family (`sans-serif`, `serif` or `monospace`) so there's always something to show.

## Step 1: load the font {#load-the-font-files}

Kbach writes `font-family`, it doesn't download fonts. Load the font files the usual way first:

- A `<link>` to Google Fonts in your page's `<head>`.
- `@font-face` in your CSS, for font files in your project.
- `next/font` on Next.js.

## Step 2: name it in the config {#name-a-font-stack}

```js title="kbach.config.js"
export default {
  extend: {
    fontFamily: {
      display: '"Cal Sans", "Inter", sans-serif',          // a new class: font-display
      sans: '"Inter", ui-sans-serif, system-ui, sans-serif', // replaces the built-in sans
    },
  },
};
```

- A name of your own, like `display`, adds a class: `font-display`.
- `sans`, `serif` or `mono` replaces that built-in stack. Replacing `sans` changes `font-sans`, which is what most text uses.
- Leave them out and `font-sans`, `font-serif` and `font-mono` keep the built-in stacks, with `extend` or with `theme`.

## Step 3: use it {#use-it}

```html
<h1 class="font-display text-4xl font-bold">Welcome</h1>
<p class="font-sans">Body text in Inter.</p>
```

This site does exactly this: its config names `display` as Fraunces, so its headings use `font-display`:

```preview
<p class="font-display text-3xl font-semibold">font-display, this site's Fraunces</p>
```

To use your font everywhere without a class on each element, put it on the outermost element once, `<body class="font-sans">`, and everything inside inherits it.

## On React Native {#on-react-native}

A phone app takes one font name, not a list, so only the first name in the stack is used: `font-display` above is `fontFamily: 'Cal Sans'`. Write the stack the web way anyway; the same config then works on Expo Web and on a device. The font itself has to be in the app, loaded with `expo-font` or linked into the native project. See [Fonts on React Native](/react-native#fonts).

## Try it {#try-it}

In the [Playground](/playground), add a Google Fonts `<link>` for a font you like to the HTML's `<head>`, then add `extend: { fontFamily: { display: '"Lobster", cursive' } }` (with that font's name) to `kbach.config.js`, and give a heading `font-display text-4xl`.

## Common mistakes {#common-mistakes}

- **The font isn't loaded.** The class is right but the text looks plain: the browser doesn't have the font and used the next one in the stack. Load the font file first.
- **Missing quotes around a name with a space.** Write `'"Cal Sans", sans-serif'`: the inner quotes belong to CSS.
- **Expecting a list on a phone.** React Native uses the first name only, and it must match a font the app has.

## Recap {#recap}

- `font-sans`, `font-serif` and `font-mono` are built in.
- `extend.fontFamily: { display: '"Cal Sans", sans-serif' }` adds `font-display`; naming `sans` replaces the default.
- Kbach doesn't load fonts: add them with a `<link>`, `@font-face` or `next/font`.
- React Native uses the first name in the stack.
