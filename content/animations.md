---
title: Custom animations
nav: Animations
description: Write your own keyframes and named animations in kbach.config.js, and use them as animate-<name> classes. No CSS file to write.
---

A **transition** smooths a change you cause, like a button fading to a darker color when you hover it. An **animation** plays by itself: a spinner that turns, a dot that pulses, a bell that wiggles. This page starts with the animations Kbach has built in, then teaches you to make your own.

## The built-in animations {#built-in-animations}

About fifty come ready to use, each as one class. These four are the most common; [Ready-made animations](/ready-made-animations) has the rest, with classes for speed, delay and repeat:

| Class | What it does | Good for |
| :-- | :-- | :-- |
| `animate-spin` | turns around, forever | a loading spinner |
| `animate-ping` | grows and fades out, forever | a notification dot |
| `animate-pulse` | fades in and out, forever | a placeholder while content loads |
| `animate-bounce` | jumps up and down, forever | an arrow saying "scroll down" |

```preview
<div class="flex flex-wrap items-center gap-10">
  <div class="size-8 rounded-full border-4 border-gold/30 border-t-gold motion-safe:animate-spin"></div>
  <span class="relative flex size-3"><span class="absolute inline-flex size-full rounded-full bg-gold opacity-75 motion-safe:animate-ping"></span><span class="relative inline-flex size-3 rounded-full bg-gold"></span></span>
  <div class="h-4 w-32 rounded bg-gold/30 motion-safe:animate-pulse"></div>
  <div class="text-2xl text-gold motion-safe:animate-bounce">↓</div>
</div>
```

## How an animation is made {#how-an-animation-is-made}

An animation has two parts:

1. **Keyframes:** the steps, like the pages of a flipbook. "At the start, tilted left; halfway, tilted right; at the end, tilted left again."
2. **The animation itself:** which keyframes to play, how long one round takes, how the speed changes, and how many times to repeat.

In `kbach.config.js`, the steps go in `extend.keyframes` and the animation in `extend.animation`. Each name in `animation` becomes a class, `animate-<name>`, and the class brings its keyframes with it, so there's no CSS file to write.

## Step 1: write the keyframes {#writing-keyframes}

```js title="kbach.config.js"
export default {
  extend: {
    keyframes: {
      wiggle: {
        '0%, 100%': { transform: 'rotate(-3deg)' },
        '50%': { transform: 'rotate(3deg)' },
      },
    },
  },
};
```

Read it as: at the start and the end (`0%, 100%`), tilted 3 degrees left; halfway (`50%`), tilted 3 degrees right.

- **Steps** are percentages of the way through (`'0%'`, `'25%'`, `'0%, 100%'` for two at once), or `from` and `to` for the start and the end.
- **Properties** are CSS properties, in camelCase (`boxShadow`, `backgroundColor`) or as quoted kebab-case (`'box-shadow'`). A CSS variable works too: `'--glow': '1'`.
- **CSS text works too,** if you'd rather write the body of `@keyframes` yourself:

```js title="kbach.config.js"
keyframes: {
  'drop-in': {
    from: { opacity: 0, transform: 'translateY(-12px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
  },
  glow: '0%, 100% { box-shadow: 0 0 0 0 rgb(124 58 237 / 0) } 50% { box-shadow: 0 0 0 6px rgb(124 58 237 / 0.35) }',
},
```

## Step 2: name the animation {#naming-animations}

```js title="kbach.config.js"
export default {
  extend: {
    keyframes: { /* wiggle, as above */ },
    animation: {
      wiggle: 'wiggle 1s ease-in-out infinite',
    },
  },
};
```

The value is a CSS `animation`, read left to right:

| Part | Here | Means |
| :-- | :-- | :-- |
| keyframes name | `wiggle` | which steps to play |
| duration | `1s` | one round takes 1 second |
| timing | `ease-in-out` | starts slow, speeds up, ends slow |
| how many times | `infinite` | forever (a number, like `3`, stops after that many) |

The key, `wiggle`, is the class name: `animate-wiggle`.

## Step 3: use it {#use-it}

```html
<button class="animate-wiggle">Wiggle</button>
```

This site's own config has exactly this `wiggle`, and a `spin-slow` (see [More you can do](#more)):

```preview
<div class="flex flex-wrap items-center gap-10">
  <button class="rounded-lg bg-sky-6 px-4 py-2 font-semibold text-white motion-safe:animate-wiggle">animate-wiggle</button>
  <svg viewBox="0 0 24 24" fill="none" class="size-8 text-sky-6 motion-safe:animate-spin-slow"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/><path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
</div>
```

## More you can do {#more}

- **Reuse a built-in's keyframes.** `'spin-slow': 'spin 3s linear infinite'` is a slower `animate-spin`, with no keyframes to write. `ping`, `pulse` and `bounce` work the same way.
- **Replace a built-in.** An `animation.spin` of your own makes `animate-spin` yours, and the same for `shake`, `fade-in-up` and every other ready-made one.
- **Change one where you use it.** `animate-duration-500`, `animate-delay-200`, `animate-once` and the [other options](/ready-made-animations#options) work with your own animations too.
- **Play several at once,** separated by commas, as in CSS. Yours and the built-ins mix: `'wiggle-pulse': 'wiggle 1s ease-in-out infinite, pulse 2s infinite'`. When two of them animate the same property, such as `transform` in both `wiggle` and `bounce`, the last one in the list wins.
- **Play it once.** `'drop-in': 'drop-in 0.5s ease-out both'` plays once when the element appears and stays at the end (`both`).

## With variants, groups and compose {#using-them}

An `animate-<name>` class works with every [variant](/variants): `hover:animate-wiggle` wiggles only on hover, `active:animate-none` stops it while pressed. With a [variant group](/variants#variant-groups) and [compose](/compose), one name can carry the whole behavior:

```html
<button class="motion-safe:(animate-glow hover:animate-wiggle active:animate-none)">Save</button>
```

```js title="kbach.config.js"
compose: {
  'btn-glow': 'btn-primary motion-safe:(animate-glow hover:animate-wiggle active:animate-none)',
},
```

## Be kind: motion-safe {#motion-safe}

Some people get dizzy or sick from movement on screen, and turn animations off in their system settings. Put your animations behind `motion-safe:`, and they only play for people who haven't: `motion-safe:animate-wiggle`. Every example on this page does. See [Reduced motion](/transitions-animation#reduced-motion).

## Without the config {#without-the-config}

`animate-[<value>]` sets `animation: <value>` straight from the class, with underscores for spaces. It brings the keyframes it names too, yours from the config or a built-in's, as in `animate-[spin_3s_linear_infinite]` or `animate-[wiggle_0.3s_ease-in-out_3]` (wiggles three times, then stops). For keyframes in your own CSS file, the class names them and your file defines them. `animate-(<custom-property>)` sets `animation: var(<custom-property>)`, for an animation kept in a CSS variable.

::classes animate-[wiggle_1s_ease-in-out_infinite] animate-(--my-animation)

```css
@keyframes wiggle {
  0%, 100% { transform: rotate(-3deg); }
  50% { transform: rotate(3deg); }
}

:root {
  --my-animation: wiggle 1s ease-in-out infinite;
}
```

```html
<button class="animate-[wiggle_1s_ease-in-out_infinite]">Wiggle</button>
<button class="animate-(--my-animation)">Wiggle</button>
```

Each `@keyframes` block is written once in `kbach.css`, however many classes use it. On a plain HTML page, the same `keyframes` and `animation` go in `window.kbachConfig`.

## On React Native {#on-react-native}

Keyframes are CSS, so all of this is for the web: React with Vite or Next.js, and plain HTML. React Native doesn't run CSS keyframe animations, and `@kbach/react-native` doesn't read `keyframes` or `animation`, so an `animate-*` class does nothing in a phone app.

## Try it {#try-it}

In the [Playground](/playground), add the `wiggle` keyframes and animation from Step 1 and 2 to `kbach.config.js`, and give a button `motion-safe:animate-wiggle`. Then change `1s` to `0.3s`, `infinite` to `3`, and `3deg` to `10deg`, one at a time, to see what each part does.

## Common mistakes {#common-mistakes}

- **An animation with no keyframes.** `animation: { wiggle: 'wiggle 1s infinite' }` needs a `wiggle` in `keyframes` (or a built-in name like `spin`); otherwise nothing moves.
- **Two different names.** The name in the animation's value must match the keyframes' key exactly: `fade-in` and `fadeIn` are different.
- **Spaces inside `animate-[…]`.** Write underscores: `animate-[spin_3s_linear_infinite]`.
- **No `motion-safe:`.** It works, but people who asked for less motion get it anyway.

## Recap {#recap}

- `animate-spin`, `animate-pulse` and about fifty [more](/ready-made-animations) are built in.
- `extend.keyframes` holds the steps; `extend.animation` names an animation, which becomes `animate-<name>`.
- A value reads `name duration timing count`: `'wiggle 1s ease-in-out infinite'`.
- Put animations behind `motion-safe:`. They're web only.
