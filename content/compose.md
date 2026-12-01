---
title: Compose
description: Give a long list of classes a name in kbach.config.js and use the name as a class. Kbach's way to reuse classes, with no @apply.
---

> [!NOTE] New in 1.1.1, in beta
> Install the beta to use `compose`: `npm i @kbach/react@beta`, or `@kbach/react-native@beta`, or the script `https://cdn.jsdelivr.net/npm/@kbach/browser@beta`. The normal install is still 1.1.0, which doesn't have it.

Utility classes are short, but a real button needs many of them:

```html
<button class="inline-flex items-center gap-2 rounded-lg bg-blue-6 px-4 py-2 font-semibold text-white hover:bg-blue-7">Save</button>
<button class="inline-flex items-center gap-2 rounded-lg bg-blue-6 px-4 py-2 font-semibold text-white hover:bg-blue-7">Send</button>
<button class="inline-flex items-center gap-2 rounded-lg bg-blue-6 px-4 py-2 font-semibold text-white hover:bg-blue-7">Share</button>
```

Writing that on every button is slow, and when the design changes, you have to find and fix each copy. **Compose** lets you write the list once, give it a name, and use the name instead.

## Step 1: name a set of classes {#name-a-set-of-classes}

In `kbach.config.js`, add a `compose` section. Each key is a name, and its value is the classes it stands for:

```js title="kbach.config.js"
export default {
  compose: {
    btn: 'inline-flex items-center gap-2 rounded-lg bg-blue-6 px-4 py-2 font-semibold text-white hover:bg-blue-7',
  },
};
```

## Step 2: use the name as a class {#use-the-name}

```html
<button class="btn">Save</button>
<button class="btn">Send</button>
<button class="btn">Share</button>
```

Each button gets every class in `btn`, hover included. Change `bg-blue-6` to `bg-green-6` in the config, and all three change.

## Step 3: build names from names {#names-from-names}

A name can use another name, so you can make a family of buttons that share a base:

```js title="kbach.config.js"
compose: {
  btn: 'inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold',
  'btn-primary': 'btn bg-blue-6 text-white hover:bg-blue-7',
  'btn-danger': 'btn bg-red-6 text-white hover:bg-red-7',
  'btn-ghost': 'btn text-blue-7 hover:bg-blue-1',
},
```

`btn-primary` starts with `btn`, so it gets all of `btn`'s classes, then its own colors. Change the corners in `btn`, and every button follows.

## What a value can hold {#values}

- **A class string, or an array of them.** An array is joined with spaces, so a long name can be split into lines that each say one thing:

```js title="kbach.config.js"
'btn-primary': [
  'btn bg-blue-6 text-white',                          // look
  'hover:(bg-blue-7 shadow-lg) active:(scale-95)',     // interaction
  'dark:bg-blue-5',                                    // dark mode
],
```

- **[Variant groups](/variants#variant-groups):** `hover:(bg-blue-7 shadow-lg)` inside a value works as it does in a `class`.
- **Other names from `compose`,** as in Step 3. A name can't contain itself: one that refers back to itself, directly or through another name, stays as written and does nothing.
- **Your [custom animations](/animations):** `'btn-glow': 'btn-primary motion-safe:(animate-glow hover:animate-wiggle)'`.

## Using a name {#using-a-name}

- **Variants and `!` work** as on any class: `md:btn` applies from medium screens up, `dark:btn-primary` in dark mode only, and `btn!` makes every class in it important.
- **Your own classes win.** A name is a starting point, and an element can change any part of it:

```html
<button class="btn-primary px-8">Wider</button>         <!-- px-8 beats the px-4 inside btn -->
<button class="btn-primary bg-purple-6">Purple</button> <!-- bg-purple-6 beats bg-blue-6 -->
```

This works whichever order you write them in: `px-8 btn-primary` gives `px-8` too.

- **A name replaces a built-in class of the same name.** Name yours `btn` or `card`, not `flex` or `hidden`.

## Where it goes {#where-it-goes}

At the top level of `kbach.config.js`, next to `darkMode`, or under `extend`, next to your colors. Both are read. When a name is in both, the top-level one wins:

```js title="kbach.config.js"
export default {
  compose: { btn: 'rounded-lg px-4 py-2' },
  extend: {
    colors: { brand: '#7c3aed' },
    compose: { badge: 'rounded-full bg-brand/10 px-3 py-1 text-sm text-brand' },
  },
};
```

On a plain HTML page, `compose` goes in `window.kbachConfig`, the same way. See [Plain HTML](/plain-html#groups-and-compose).

## What you get {#what-you-get}

The name stays on the element as you wrote it. Nothing in your code or on the page is rewritten.

**On the web**, the name gets the CSS of all its classes under its own name, one block per selector, the way you'd write it by hand:

```css title="kbach.css"
.btn-primary {
  display: inline-flex;
  align-items: center;
  /* …every class in btn and btn-primary… */
}
@media (hover: hover) {
  .btn-primary:hover { background-color: …; box-shadow: …; }
}
.dark .btn-primary { background-color: …; }
```

**On React Native**, the name is turned into the styles of its classes when the element renders, with the same rule that your own classes win. A `dark:`, `md:` or `active:` inside a name still updates when the theme, the screen width or the press changes.

Saving `kbach.config.js` while the dev server runs updates the page, no restart needed (on React Native, restart Metro with its cache cleared, as for any config change).

## Try it {#try-it}

`compose` is in the beta, which the [Playground](/playground) doesn't run yet. In a project with `@kbach/react@beta`:

1. Add `compose: { btn: 'rounded-lg bg-blue-6 px-4 py-2 font-semibold text-white' }` to `kbach.config.js`.
2. Put `<button className="btn">Save</button>` on a page.
3. Add `'btn-danger': 'btn bg-red-6'` and a second button with `btn-danger`.
4. Give the first button `className="btn px-8"` and watch only that one get wider.

## Common mistakes {#common-mistakes}

- **Using the normal install.** `npm i @kbach/react` is 1.1.0, without `compose`: the name gets no style and is flagged as an unknown class. Install `@kbach/react@beta`.
- **A name that's already a class.** `compose: { flex: '…' }` replaces the real `flex` everywhere. Pick names that aren't classes: `btn`, `card`, `badge`.
- **Building the name in code.** Like any class, write the name in full: `'btn-' + kind` gets no CSS on the web (see [Dynamic classes](/dynamic-classes)).
- **A hyphen in an unquoted key.** `btn-primary: '…'` is a syntax error; write `'btn-primary': '…'`.

## Coming from @apply {#coming-from-apply}

Kbach has no `@apply`, and doesn't read CSS for class names. `compose` does the same job in the config: a name for a set of classes, with variants, that you use as a class. See [Coming from Tailwind CSS](/coming-from-tailwind).

## Recap {#recap}

- `compose: { btn: 'rounded-lg px-4 py-2 …' }` lets you write `class="btn"`.
- A name can use other names, variant groups and your animations; an array splits a long one into lines.
- Variants and `!` work on a name: `md:btn`, `btn!`. Your own classes on the element win.
- It goes at the top level or under `extend`, and works on the web, React Native and plain HTML (1.1.1 beta).
