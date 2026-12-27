---
title: kbach.config.js
nav: kbach.config.js
description: One file for your own colors, sizes, screens, fonts and animations. You need it only when the built-in ones aren't enough.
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

Now `bg-brand`, `text-brand`, `border-brand` and every other color class exist. That's what this file does: you give something a name, and you get classes for it.

## Make the file {#where-it-goes}

Put `kbach.config.js` in your project's main folder, next to `package.json`. Kbach finds it by itself, and so does the [VS Code extension](/editor-setup).

```text
my-app/
├── package.json
├── kbach.config.js
└── src/
```

A [plain HTML page](/plain-html#your-colors-and-settings) has no such file. There, the same settings go in a script.

> [!TIP] Let the editor help
> Put `/** @type {import('@kbach/react').KbachConfig} */` on the line above `export default`. Your editor then suggests the settings.

## Every setting {#every-setting}

| Setting | What you get | More |
| :-- | :-- | :-- |
| `darkMode` | A button that switches dark mode | [Dark mode](/dark-mode#add-a-toggle) |
| `extend.colors` | Your colors | [Your colors](/theme-colors) |
| `extend.spacing` | Your sizes, by name | [Your sizes](/spacing-scale) |
| `extend.screens` | Your screen sizes | [Your screens](/screens) |
| `extend.fontFamily` | Your fonts | [Your fonts](/fonts) |
| `extend.container` | A centered `container`, with padding | [Container](/container) |
| `extend.keyframes`, `extend.animation` | Your animations | [Your animations](/animations) |
| `compose` | One name for many classes | [Compose](/compose) |

`darkMode` and `compose` are at the top. The rest goes in `extend`.

## Add, or replace {#theme-or-extend}

`extend` **adds** to what's built in. `theme` **replaces** it:

```js title="kbach.config.js"
export default {
  theme: {
    colors: { white: '#ffffff', ink: '#1f272b', brand: '#ff6b35' },
  },
};
```

Now there are only three colors. `bg-blue-6` does nothing, and you get a warning for it. A design team may want that. Everyone else wants `extend`.

| In `theme` | What's left |
| :-- | :-- |
| `colors` | Only yours. `white`, `black`, `transparent` and `current` go too |
| `screens` | Only yours. `md:` is gone, unless you name it |
| `spacing` | Your names. Numbers like `p-4` still work |
| `fontFamily` | Yours, and the built-in three |

Nothing else can go in `theme`. A value in brackets, like `bg-[#123456]`, always works.

## When you change it {#when-changes-apply}

- **Vite and Next.js:** save the file, and the page updates.
- **React Native:** start again with `npx expo start --clear`.
- **Plain HTML:** reload the page.

To change settings while a React app runs, call [`applyKbachConfig()`](/react-api#applykbachconfig).

## If it doesn't work {#common-mistakes}

- **A color outside `extend`.** `export default { colors: … }` is ignored.
- **A name with a dash, and no quotes.** Write `'brand-dark': '#c2410c'`. A name that starts with a digit needs quotes too: `'3xl'`.
- **`module.exports` in a project with `"type": "module"`** in its `package.json`. Use `export default`.

On the web, the file can also be named `kbach.config.mjs` or `kbach.config.cjs`. React Native reads only `kbach.config.js`.
