---
title: Your animations
nav: Your animations
description: Make an animation of your own, and use it as a class.
---

```preview mark="motion-safe:animate-sway"
<button class="rounded-lg bg-sky-8 px-5 py-3 font-semibold text-white motion-safe:animate-sway" type="button">Your order is ready</button>
```

```js title="kbach.config.js"
export default {
  extend: {
    keyframes: {
      sway: {
        '0%, 100%': { transform: 'rotate(-3deg)' },
        '50%': { transform: 'rotate(3deg)' },
      },
    },
    animation: {
      sway: 'sway 1s ease-in-out infinite',
    },
  },
};
```

About fifty are [ready-made](/ready-made-animations), so look there first. Your own needs two parts.

## The steps: keyframes {#writing-keyframes}

What it looks like at each moment. Here: a little to the left at the start and at the end, a little to the right halfway. Kbach works out what's between.

- A moment is a percentage, or `from` and `to`.
- A property is a CSS property: `backgroundColor`, or `'background-color'` in quotes.

## How it plays: animation {#naming-animations}

`'sway 1s ease-in-out infinite'` is, in order: which steps, how long one round takes, [how it speeds up](/transitions-animation#transition-timing-function), and how many times. The name on the left is the class: `animate-sway`.

For one that plays once and stays as it ended, write `both`: `'drop-in 0.5s ease-out both'`.

## Use built-in steps {#more}

You can play the built-in steps in another way, with no keyframes of your own:

```js title="kbach.config.js"
animation: {
  'spin-slow': 'spin 3s linear infinite',
},
```

- **Two at once,** with a comma: `'sway 1s infinite, pulse 2s infinite'`. If both change the same property, only the last one shows.
- **A built-in name** replaces that animation: your own `spin` changes `animate-spin`.
- The [speed, delay and repeat classes](/ready-made-animations#options) work on yours too.

## For one place {#without-the-config}

Write it in the class, with `_` for a space. It finds your keyframes and the built-in ones:

::classes animate-[spin_3s_linear_infinite] animate-(--my-animation)

## If it doesn't move {#common-mistakes}

- The first word in `animation` must be a name in `keyframes`, spelled the same.
- Your device may ask for less motion. Then [`motion-safe:`](/transitions-animation#reduced-motion) keeps it still.
