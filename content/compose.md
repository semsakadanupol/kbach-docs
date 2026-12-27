---
title: Compose
description: One name for many classes. Write a button's classes once, and use them everywhere as btn.
---

```js title="kbach.config.js"
export default {
  compose: {
    btn: 'inline-flex items-center rounded-lg px-4 py-2 font-semibold',
    'btn-primary': 'btn bg-blue-6 text-white hover:bg-blue-7',
    'btn-danger': 'btn bg-red-7 text-white hover:bg-red-8',
  },
};
```

```html
<button class="btn-primary">Save</button>
<button class="btn-danger">Delete</button>
```

A name can use another name: both buttons start from `btn`. Make the corners rounder in `btn`, and every button follows.

## Change one of them {#using-a-name}

The element's own classes win, in any order. `btn-primary px-8` is the same button, but wider.

Variants work too: `md:btn`, `dark:btn-primary`.

## A long list {#values}

Use an array, one line for each idea:

```js title="kbach.config.js"
'btn-primary': [
  'btn bg-blue-6 text-white',
  'hover:(bg-blue-7 shadow-lg) active:scale-95',
  'dark:bg-blue-5',
],
```

## Compose, or a component? {#compose-or-component}

If you use React, make a `<Button>` component first. It keeps the HTML and the behavior together, and you may never need `compose`. It's most useful in plain HTML, and for a look that many different elements share.

## What it makes {#what-you-get}

On the web, `kbach.css` gets one rule named `.btn-primary`, with all its styles. On React Native, the element gets the styles of all its classes. The name stays in your HTML as you wrote it.

If you know `@apply` from Tailwind, this is what Kbach has for it.

## Where it goes {#where-it-goes}

At the top of the config, or in `extend`. If a name is in both, the one at the top wins.

## If it doesn't work {#common-mistakes}

- **A name that's a class already.** A `compose` named `flex` replaces the real `flex` everywhere.
- **A name with a dash, and no quotes.** Write `'btn-primary'`.
- **A name built in code,** like `'btn-' + kind`. [Write it in full](/dynamic-classes).
