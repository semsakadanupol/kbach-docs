---
title: Common mistakes
description: What goes wrong for nearly everyone at first. The page opens, there's no error, and something has no style.
---

| What you see | It's probably |
| :-- | :-- |
| Headings, buttons and lists look plain | Nothing. That's [the reset](/reset) |
| The phone's layout is on the big screen too | [`sm:` is used for "small"](/responsive-design#phone-first) |
| One color is missing | [A shade like `500`](#shades-from-50-to-950) |
| A color that changes is missing | [A name made from pieces](#a-class-glued-together) |
| The dark mode button does nothing | [`darkMode` isn't set](#a-theme-button-with-no-strategy) |
| Your own colors are missing, in a plain HTML page | [The settings come too late](#settings-after-the-script) |
| Nothing has a style, in a phone app | [No Babel plugin](#no-babel-plugin) |
| One class does nothing, on a phone | [It's web only](#web-only-classes-in-react-native) |

## A shade like 500 {#shades-from-50-to-950}

```html
<p class="text-amber-700">…</p> <!-- ✗ -->
<p class="text-amber-8">…</p>   <!-- ✓ -->
```

Kbach's shades go from `1` to `12`. If you come from Tailwind CSS:

| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` | `11` |

Paste your code into the [Playground](/playground), and **Fix all** changes every one.

## A name made from pieces {#a-class-glued-together}

```tsx
<div className={'bg-' + color + '-6'} />                 // ✗
<div className={late ? 'bg-rose-6' : 'bg-emerald-6'} />  // ✓
```

On the web, Kbach reads your code but doesn't run it, so it must see the whole name. [Dynamic classes](/dynamic-classes) has a way for every case.

## The dark mode button does nothing {#a-theme-button-with-no-strategy}

At first, dark mode follows the device, and nothing else can change it. For a button, set this:

```js title="kbach.config.js"
export default {
  darkMode: 'class',
};
```

## Settings after the script {#settings-after-the-script}

In a plain HTML page, Kbach reads your settings once, when it starts. They go first:

```html
<script>
  window.kbachConfig = { darkMode: 'class' };
</script>
<script src="https://cdn.jsdelivr.net/npm/kbach-browser"></script>
```

## No Babel plugin {#no-babel-plugin}

In a phone app, `className` does nothing without `'kbach-react-native/babel-plugin'` in `babel.config.js`. [Add it](/installation?tab=react-native#rn-babel), then start with `npx expo start --clear`.

## A web only class on a phone {#web-only-classes-in-react-native}

A phone has no grid, no gradients, no `transition` and no `group-hover:`. [What to use for each](/react-native#what-doesnt-work).

## Find them all at once {#check-your-page}

- **[The VS Code extension](/editor-setup)** marks wrong classes while you type.
- **The terminal** lists them, in a React project on the web.
- **The [Playground](/playground)** marks them in any HTML that you paste.

Still stuck? See [Troubleshooting](/troubleshooting).
