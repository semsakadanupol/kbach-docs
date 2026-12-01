---
title: kbach.config.js
nav: kbach.config.js
description: One optional settings file at the root of your project. It adds your own colors, spacing, screen sizes, fonts and animations, and every platform and the editor extension read it.
---

Kbach works with no settings at all: `bg-blue-6`, `p-4` and `md:flex` are built in. When your design needs something of its own, like your brand's color, a font, or a breakpoint for tablets, you write it once in a settings file called `kbach.config.js`, and new classes for it appear everywhere.

This page teaches the file step by step. The pages after it go through each setting in detail.

## What a config file is {#what-it-is}

A config file is a JavaScript file that **exports one object**. Each key in the object is a setting:

```js title="kbach.config.js"
export default {
  extend: {
    colors: {
      brand: '#ff6b35',
    },
  },
};
```

Read it from the outside in:

- `export default { … }` hands the object to Kbach. You never import this file yourself; Kbach finds it.
- `extend` means "add to what's built in". Almost everything you write goes inside it.
- `colors` is the section for colors, and `brand: '#ff6b35'` adds one color named `brand`.

With just that file, `bg-brand`, `text-brand` and `border-brand` exist, and work like any built-in color.

## Step 1: create the file {#where-it-goes}

Create `kbach.config.js` in the root folder of your project, **next to `package.json`**. Not in `src/`, not in `public/`.

```text
my-app/
├── package.json
├── kbach.config.js   ← here
└── src/
```

Who reads it:

- The **Vite and PostCSS plugins** (React on the web, Next.js) find it at the project root.
- The **React Native Babel plugin** applies it before your app's first render.
- The **VS Code extension** reads it, so completion and warnings know your colors.
- On a **plain HTML page** there's no file: the same object goes in `window.kbachConfig`, in a script before the Kbach script (see [Plain HTML](/plain-html#your-colors-and-settings)).

> [!TIP] Get autocompletion for the settings
> Put `/** @type {import('@kbach/react').KbachConfig} */` on the line above `export default`. Most editors then suggest the setting names as you type and underline a misspelled one.

## Step 2: add a setting and use it {#first-setting}

Add your color, save the file, and use the new class:

```js title="kbach.config.js"
/** @type {import('@kbach/react').KbachConfig} */
export default {
  extend: {
    colors: {
      brand: '#ff6b35',
    },
  },
};
```

```html
<button class="rounded-lg bg-brand px-4 py-2 font-semibold text-white">Buy now</button>
```

The button is orange. On the web, saving the file rebuilds the CSS while the dev server runs; on React Native, restart Metro with its cache cleared (see [When changes apply](#when-changes-apply)).

This site does the same thing with its own gold color. Its config has `gold: '#c7a25d'`, so this works here:

```preview
<div class="flex flex-wrap items-center gap-3">
  <span class="rounded-lg bg-gold px-4 py-2 font-semibold text-white">bg-gold</span>
  <span class="rounded-lg border-2 border-gold px-4 py-2 font-semibold text-gold">border-gold text-gold</span>
  <span class="rounded-lg bg-gold/15 px-4 py-2 font-semibold text-gold">bg-gold/15</span>
</div>
```

## The whole shape {#the-shape}

Every setting Kbach has, in one file. You never need all of them; start with the one you need:

```js title="kbach.config.js"
/** @type {import('@kbach/react').KbachConfig} */
export default {
  darkMode: 'media', // how dark mode switches: 'media' (default), 'class' or 'attribute'
  theme: {
    // REPLACES a whole section of the built-in values (rarely what you want).
    // Only these four can go here; see "theme or extend" below.
    colors: {},     // only your colors: bg-blue-6 and the rest are gone
    spacing: {},    // only your named sizes (numbers like p-4 still work)
    screens: {},    // only your breakpoints
    fontFamily: {}, // your font stacks
  },
  extend: {
    // ADDS to the built-in values. This is what you usually want.
    colors: {},     // your colors
    spacing: {},    // named sizes for padding, margin, gap, width…
    screens: {},    // breakpoints for md:, lg: and your own
    fontFamily: {}, // font stacks for font-<name>
    container: {},  // centering and padding for the container class
    keyframes: {},  // your own animation steps (web only)
    animation: {},  // named animations for animate-<name> (web only)
  },
  compose: {},      // names for sets of classes (1.1.1 beta)
};
```

## Every setting {#every-setting}

| Setting | What it does | Learn it |
| :-- | :-- | :-- |
| `darkMode` | How `dark:` switches: `'media'` follows the system (the default), `'class'` and `'attribute'` let a button switch it | [Dark mode](/dark-mode#add-a-toggle) |
| `extend.colors` | Your own colors, references to palette colors, colors with opacity, colors with a light and a dark value | [Theme colors](/theme-colors) |
| `extend.spacing` | Named sizes for `p-*`, `m-*`, `gap-*`, `w-*` and the rest, or a different size for a number | [Spacing scale](/spacing-scale) |
| `extend.screens` | Your own breakpoints, or a different width for a built-in one | [Screens](/screens) |
| `extend.fontFamily` | Named font stacks for `font-<name>` | [Fonts](/fonts) |
| `extend.container` | Centering and side padding for the `container` class | [Container](/container) |
| `extend.keyframes` | Your own animation steps (web only) | [Custom animations](/animations) |
| `extend.animation` | Named animations for `animate-<name>` (web only) | [Custom animations](/animations#naming-animations) |
| `compose` | A name for a set of classes, used as a class (1.1.1 beta); also allowed under `extend` | [Compose](/compose) |
| `theme.colors`, `theme.spacing`, `theme.screens`, `theme.fontFamily` | The same sections, replacing the built-in ones instead of adding to them | [theme or extend](#theme-or-extend) |

## theme or extend {#theme-or-extend}

Think of the built-in values as a box of crayons:

- **`extend` adds your crayons to the box.** Your `brand` color joins the 26 color families, so `bg-brand` and `bg-blue-6` both work.
- **`theme` empties the box first, then puts in only yours.** `theme.colors` with just `brand` leaves `bg-brand` and nothing else: `bg-blue-6`, `text-white` and the rest are gone.

Use `extend` unless you want that strict, only-my-colors design system. `theme` accepts `colors`, `spacing`, `screens` and `fontFamily`. `container`, `keyframes`, `animation` and `compose` only go under `extend` (or, for `compose`, at the top level).

### What theme does to each section {#what-theme-does}

The four sections don't all replace the same way:

| Section | With `extend` | With `theme` |
| :-- | :-- | :-- |
| `colors` | Your colors join the palette | **Only your colors exist.** `bg-blue-6`, `text-white`, `bg-black`, `bg-transparent` and `text-current` are gone too, since they're palette colors; add the ones you want back yourself |
| `spacing` | Your named sizes join the scale | Only your named sizes. Numbers keep working: `p-4` is still 16px |
| `screens` | Your breakpoints join `sm` … `2xl`, or move one | **Only your breakpoints.** Use only the names you listed: after replacing them with `tablet`, `md:flex` gets no style and is flagged as an unknown class (in 1.1.0, before the 1.1.1 beta, it applied at every width) |
| `fontFamily` | Your stacks join `sans`, `serif`, `mono` | Your stacks; `font-sans`, `font-serif` and `font-mono` still give the built-in stacks unless you name them |

A value in square brackets always works, whatever `theme` says: `bg-[#123456]`, `p-[18px]`.

### A strict design system {#a-strict-design-system}

Here is `theme` used on purpose: a team that wants only its own five colors and two breakpoints, so nobody can use a color that isn't in the design.

```js title="kbach.config.js"
export default {
  theme: {
    colors: {
      // the basics come back only if you list them
      white: '#ffffff',
      black: '#000000',
      transparent: 'transparent',
      current: 'currentColor',
      // the design's own colors
      brand: '#ff6b35',
      ink: '#1f272b',
      paper: '#faf7f0',
    },
    screens: {
      tablet: 768,
      desktop: 1280,
    },
  },
  extend: {
    colors: {
      // extend still adds on top of your theme
      'brand-soft': 'brand/20',
    },
  },
};
```

What works now:

```html
<main class="bg-paper text-ink">                  <!-- your colors -->
  <button class="bg-brand text-white tablet:px-8"> <!-- your breakpoints -->
  <span class="bg-brand-soft">                     <!-- added with extend -->
  <span class="bg-blue-6">                         <!-- no style: not in this palette -->
```

`bg-blue-6` gets no CSS, and on the web the dev server and the VS Code extension flag it as an unknown class, which is the point: the design's palette is the only one.

## A complete example {#a-complete-example}

This is the config of the site you're reading. The colors come from the Kbach logo:

```js title="kbach.config.js"
export default {
  darkMode: 'class',
  extend: {
    fontFamily: {
      sans: '"Geist", ui-sans-serif, system-ui, sans-serif',
      display: '"Fraunces", ui-serif, Georgia, serif',
      mono: '"Geist Mono", ui-monospace, monospace',
    },
    colors: {
      gold: '#c7a25d',
      logo: '#2e393f',
      page: { light: '#faf7f0', dark: '#1a2125' },
      card: { light: '#ffffff', dark: '#243036' },
      line: { light: '#e4dccb', dark: '#33424a' },
      ink: { light: '#1f272b', dark: '#ece6d8' },
      muted: { light: '#5b676d', dark: '#9aa8ae' },
      accent: { light: '#87642f', dark: '#d6b46f' },
      'accent-ink': { light: '#ffffff', dark: '#1a1b1b' },
    },
  },
};
```

What each part gives:

- `darkMode: 'class'`: the moon button in the header switches the theme.
- `fontFamily`: `font-display` uses Fraunces (the headings), and `font-sans` is Geist instead of the default.
- `page`, `card`, `ink`…: colors with a light and a dark value, so `bg-page text-ink border-line` is right in both modes with no `dark:` at all.
- `gold`: one color for both modes, so `bg-gold/10` is a light gold wash anywhere.

This site is a web app. On React Native, write light and dark colors in the grouped form instead (`dark: { page: '#1a2125' }`); see [Theme colors](/theme-colors#colors-for-light-and-dark-mode).

## compose {#compose}

`compose` names a set of classes, which you then use as a class (1.1.1 beta):

```js title="kbach.config.js"
compose: {
  btn: 'inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold',
  'btn-primary': ['btn bg-blue-6 text-white', 'hover:(bg-blue-7 shadow-lg) dark:bg-blue-5'],
},
```

`<button class="btn-primary md:px-8">` then has all of it, with your own `md:px-8` winning. [Compose](/compose) teaches it step by step.

## When changes apply {#when-changes-apply}

- **Vite and Next.js:** save the file and the CSS is rebuilt, no restart needed. If the file has a mistake mid-edit, the terminal says so and the last working config stays in use.
- **React Native:** restart Metro with its cache cleared: `npx expo start --clear` or `npx react-native start --reset-cache`.
- **Plain HTML:** reload the page. To change the settings while the page runs, call `Kbach.config({ ... })`.
- **At runtime in React:** to change the theme while the app runs, after a login for example, call `applyKbachConfig(config)`. See the [React API](/react-api#applykbachconfig).

## export default or module.exports {#export-default-or-module-exports}

There are two ways to write "this file gives Kbach this object", and your project decides which one works:

```js title="kbach.config.js"
export default { /* … */ };     // an ES module: always fine
```

```js title="kbach.config.js"
module.exports = { /* … */ };   // CommonJS: only without "type": "module"
```

Look in your `package.json`. If it has `"type": "module"` (projects made from the Vite and React Router templates do), use `export default`: `module.exports` doesn't exist there and the file fails to load. Without it, both work. On the web you can also name the file `kbach.config.mjs` (always an ES module) or `kbach.config.cjs` (always CommonJS). React Native only reads `kbach.config.js`.

## Common mistakes {#common-mistakes}

> [!WARNING] Quote keys that contain a hyphen
> The file is JavaScript, not JSON. `accent-ink: '#fff'` is a syntax error. Write `'accent-ink': '#fff'`. The same goes for a key that starts with a digit, like `'3xl'`. On the web the build stops with that error; on React Native it shows up as a Metro bundling error.

- **The file is in the wrong folder.** It goes next to `package.json`, not in `src/`.
- **A setting outside `extend`.** `export default { colors: { … } }` is ignored: colors go in `extend.colors` (or `theme.colors`). `darkMode` and `compose` are the settings that go at the top level.
- **`theme` instead of `extend`.** Your colors work but every built-in one is gone. Use `extend` to add.
- **`module.exports` in a `"type": "module"` project.** Use `export default`, as explained [above](#export-default-or-module-exports).
- **No restart on React Native.** Metro keeps the old config until you start it with `--clear` (Expo) or `--reset-cache`.

## Recap {#recap}

- `kbach.config.js` sits next to `package.json` and exports one object.
- Put your settings in `extend` to add to the built-in values; `theme` replaces them.
- Each setting makes new classes: a color named `brand` gives `bg-brand`, `text-brand`, `border-brand` and the rest.
- The pages after this one teach each setting: [Theme colors](/theme-colors), [Spacing scale](/spacing-scale), [Screens](/screens), [Fonts](/fonts), [Container](/container), [Custom animations](/animations) and [Compose](/compose).
