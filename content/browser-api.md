---
title: CDN script API
nav: CDN script API
description: The window.kbachConfig object and the window.Kbach API of @kbach/browser.
---

The [script](/plain-html) styles your page by itself. Use `window.Kbach` when your own code needs something from it. Your settings go in [`window.kbachConfig`](/plain-html#your-colors-and-settings).

## window.Kbach

### Kbach.ready

```js
await Kbach.ready;
```

A promise that resolves once the engine has loaded and the page has been styled for the first time.

### Kbach.config(cfg)

```js
Kbach.config({ extend: { colors: { brand: '#2563eb' } } });
```

Applies a new config and styles the whole page again.

### Kbach.refresh()

Styles the whole page again. Changes to the page are picked up on their own, so you rarely need this.

### Kbach.setMode(mode) and Kbach.toggle()

```js
Kbach.setMode('dark'); // 'light', 'dark' or 'system'
Kbach.toggle();
```

The choice is saved in `localStorage` and restored on the next visit. Needs `darkMode: 'class'` or `'attribute'`.

## Script attributes

| Attribute | |
| :-- | :-- |
| `data-wasm` | Where to load `kbach_core_engine_bg.wasm` from, when it isn't next to the script |

## What gets styled {#what-gets-styled}

Every class on the page, once the engine is there, and everything you add or change later. A class it doesn't know is left to your own CSS.

It changes a `class` only when there's a [variant group](/variants#variant-groups) in it: `hover:(a b)` becomes `hover:a hover:b`.
