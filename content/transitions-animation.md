---
title: Transitions & Animation
description: Which properties transition, how long, with what easing and delay, plus springy curves and the everyday loading animations.
---

Without help, a change on the page happens instantly: a button turns from blue to violet in a single frame. A **transition** makes the change take a moment, so the color fades across instead. An **animation** is movement that runs by itself, like a spinning loader, with no hover or click needed.

```html
<button class="bg-sky-6 transition-colors duration-300 hover:bg-violet-6">Save</button>
```

Read it as: the button is sky blue, and when you point at it, it fades to violet over 300 milliseconds (0.3 seconds).

A transition goes on the element **before** anything changes, not on the hover. It tells the browser "when these properties change, take your time". The `hover:` class makes the change.

Transitions and animations are web only. On React Native, use React Native's `Animated` or Reanimated.

## Transition property

Which properties take their time when they change:

| Class | What fades |
| :-- | :-- |
| `transition` | The common ones: colors, opacity, shadows and transforms. The usual choice. |
| `transition-colors` | Background, text and border colors only |
| `transition-opacity` | Opacity only |
| `transition-shadow` | Shadows only |
| `transition-transform` | Moving, turning and scaling only |
| `transition-all` | Everything that can fade, sizes included |
| `transition-none` | Nothing: changes happen instantly |

Each one comes with a sensible speed (150ms) and easing, so a bare `transition` already looks right. `duration-*` and `ease-*` change them, written before or after it.

::classes transition transition-all transition-colors transition-opacity transition-shadow transition-transform transition-none transition-[height]

```preview
<div class="flex flex-wrap gap-4">
  <button class="rounded-lg bg-sky-6 px-4 py-2 font-semibold text-white transition-colors hover:bg-violet-6">transition-colors</button>
  <button class="rounded-lg bg-sky-6 px-4 py-2 font-semibold text-white transition hover:(-translate-y-1 shadow-lg shadow-sky-6/40)">transition</button>
  <button class="rounded-lg bg-sky-6 px-4 py-2 font-semibold text-white transition-none hover:bg-violet-6">transition-none</button>
</div>
```

Point at each one. The last has `transition-none`, so it jumps straight to violet.

## Transition behavior

Some properties, like `display` (shown or `hidden`), can't be half way: they're either on or off. Normally they skip the transition and change at once, so an element that becomes `hidden` vanishes before it can fade out. `transition-discrete` makes them wait until the fade has finished.

::classes transition-normal transition-discrete

## Transition duration

How long the change takes, in milliseconds (1000 is one second):

- 100 to 200 for small things like a button's color, so it feels quick;
- 300 to 500 for bigger movement, like a panel sliding open;
- more than that feels slow in an interface, so keep it for decoration.

::classes duration-0 duration-75 duration-100 duration-150 duration-200 duration-300 duration-500 duration-700 duration-1000 duration-[2s] duration-initial

```preview
<div class="flex flex-wrap gap-4 font-mono text-xs">
  <div class="rounded-lg bg-gray-1 px-4 py-3 text-gray-12 transition duration-150 hover:(bg-sky-6 text-white) dark:(bg-gray-9 text-white)">duration-150</div>
  <div class="rounded-lg bg-gray-1 px-4 py-3 text-gray-12 transition duration-500 hover:(bg-sky-6 text-white) dark:(bg-gray-9 text-white)">duration-500</div>
  <div class="rounded-lg bg-gray-1 px-4 py-3 text-gray-12 transition duration-1000 hover:(bg-sky-6 text-white) dark:(bg-gray-9 text-white)">duration-1000</div>
</div>
```

## Transition timing function

The **easing**: whether the change goes at one steady speed or speeds up and slows down.

| Class | Feels like |
| :-- | :-- |
| `ease-linear` | The same speed all the way, like a machine |
| `ease-in` | Starts slow, ends fast, like something falling. Good for things leaving. |
| `ease-out` | Starts fast, ends slow, like something settling. Good for things arriving. |
| `ease-in-out` | Slow, fast, slow. Good for things moving from one place to another. |

These have more character. Keep them for movement and size; a color can't overshoot:

| Class | Feels like |
| :-- | :-- |
| `ease-in-back` `ease-out-back` `ease-in-out-back` | Pulls back a little first, or goes a little too far and returns |
| `ease-in-expo` `ease-out-expo` `ease-in-out-expo` | Like `ease-in`, `ease-out` and `ease-in-out`, but much sharper |
| `ease-spring` | A soft spring that settles. Needs a longer duration, 500ms or more |
| `ease-elastic` | A loose spring that swings past the end a few times |
| `ease-bounce` | A ball that bounces before it lies still |

For any other curve, write a `cubic-bezier()` in brackets.

::classes ease-linear ease-in ease-out ease-in-out ease-in-back ease-out-back ease-in-out-back ease-in-expo ease-out-expo ease-in-out-expo ease-spring ease-elastic ease-bounce ease-initial ease-[cubic-bezier(0.22,1,0.36,1)]

```preview
<div class="group space-y-2 rounded-xl bg-gray-1 p-4 font-mono text-xs text-white dark:bg-gray-9">
  <p class="text-gray-7 dark:text-gray-4">Hover this box</p>
  <div class="w-24 rounded-md bg-sky-6 px-2 py-1 transition-all duration-700 ease-linear group-hover:w-full">ease-linear</div>
  <div class="w-24 rounded-md bg-violet-6 px-2 py-1 transition-all duration-700 ease-in group-hover:w-full">ease-in</div>
  <div class="w-24 rounded-md bg-pink-6 px-2 py-1 transition-all duration-700 ease-out group-hover:w-full">ease-out</div>
  <div class="w-24 rounded-md bg-amber-6 px-2 py-1 transition-all duration-700 ease-in-out group-hover:w-full">ease-in-out</div>
  <div class="w-24 rounded-md bg-emerald-7 px-2 py-1 transition-all duration-700 ease-spring group-hover:w-4/5">ease-spring</div>
  <div class="w-24 rounded-md bg-rose-6 px-2 py-1 transition-all duration-700 ease-bounce group-hover:w-4/5">ease-bounce</div>
</div>
```

All six bars take 700ms. Watch how differently they get there.

## Transition delay

Waits before the change starts. Give the items of a list growing delays (`delay-75`, `delay-150`, `delay-300`), and they arrive one after another instead of all at once.

::classes delay-0 delay-75 delay-150 delay-300 delay-700 delay-1000

## Animation

An animation plays by itself. These four keep repeating, each with a usual job:

| Class | Use it for |
| :-- | :-- |
| `animate-spin` | A loading spinner: turns round and round |
| `animate-ping` | A "something new" dot: a ring grows and fades out, like a radar |
| `animate-pulse` | A placeholder while content loads: gently fades in and out |
| `animate-bounce` | Pointing at something, like a "scroll down" arrow |

::classes animate-spin animate-ping animate-pulse animate-bounce animate-none

```preview
<div class="flex flex-wrap items-center gap-10">
  <svg viewBox="0 0 24 24" fill="none" class="size-8 animate-spin text-sky-6"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/><path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
  <span class="relative flex size-4"><span class="absolute inline-flex size-full animate-ping rounded-full bg-sky-5 opacity-75"></span><span class="relative inline-flex size-4 rounded-full bg-sky-6"></span></span>
  <div class="w-48 animate-pulse space-y-2"><div class="h-3 rounded bg-gray-3 dark:bg-gray-8"></div><div class="h-3 w-2/3 rounded bg-gray-3 dark:bg-gray-8"></div></div>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-8 animate-bounce text-violet-6"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
</div>
```

The ping dot is two circles on top of each other: the one behind has `animate-ping` and grows outward, and the one in front stays still.

There are about fifty more, to fade, slide, pop, shake and shimmer things, with classes for their speed and delay, for lists that arrive one by one, and for animations that follow the scroll. See [Ready-made animations](/ready-made-animations).

## Custom animations {#custom-animations}

You can make your own animations. You describe the steps (the **keyframes**) and give the animation a name in `kbach.config.js`, under `extend.keyframes` and `extend.animation`. Each one becomes an `animate-<name>` class:

```js title="kbach.config.js"
extend: {
  keyframes: { wiggle: { '0%, 100%': { transform: 'rotate(-3deg)' }, '50%': { transform: 'rotate(3deg)' } } },
  animation: { wiggle: 'wiggle 1s ease-in-out infinite' },
},
```

Read it as: `wiggle` starts and ends turned 3 degrees one way, and is turned 3 degrees the other way half way through. Then `animate-wiggle` plays it over 1 second, forever.

[Custom animations](/animations) explains it all step by step: writing keyframes, naming animations, running several at once, using them with variants and compose, and `animate-[…]` without the config.

## Reduced motion

Some people get dizzy or sick from movement on screen, and tell their phone or computer to "reduce motion". Respect it with two variants:

- `motion-safe:` applies a class only for people who **haven't** asked for less motion. `motion-safe:animate-spin` spins for most people and stays still for the rest.
- `motion-reduce:` applies a class only for people who **have**, for example `motion-reduce:transition-none`.

```preview
<svg viewBox="0 0 24 24" fill="none" class="size-8 text-sky-6 motion-safe:animate-spin"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/><path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
```

Use `motion-safe:` for anything that moves for decoration. A color fade is gentle enough to keep for everyone.

To stop an animation that has `motion-safe:`, give the class that stops it `motion-safe:` too: `motion-safe:(hover:animate-spin active:animate-none)`. A plain `active:animate-none` loses, because a `motion-safe:` class wins over one without it. See [When two classes set the same thing](/variants#which-class-wins).

## Putting it together {#putting-it-together}

A "Save" button that changes smoothly on hover and press, and shows a spinner while it's saving:

```preview
<div class="flex flex-wrap items-center gap-4">
  <button class="rounded-lg bg-indigo-6 px-4 py-2 font-semibold text-white transition duration-150 ease-out hover:(bg-indigo-7 shadow-lg) active:scale-95">Save</button>
  <button class="inline-flex items-center gap-2 rounded-lg bg-indigo-6 px-4 py-2 font-semibold text-white opacity-75" disabled>
    <svg viewBox="0 0 24 24" fill="none" class="size-4 motion-safe:animate-spin"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/><path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
    Saving…
  </button>
</div>
```

```html
<button class="transition duration-150 ease-out hover:(bg-indigo-7 shadow-lg) active:scale-95">Save</button>
<button disabled>
  <svg class="size-4 motion-safe:animate-spin">…</svg> Saving…
</button>
```

- `transition duration-150 ease-out` makes the hover color, the shadow and the press all quick and smooth.
- `active:scale-95` shrinks the button a little while it's pressed.
- The spinner has `motion-safe:animate-spin`, so it turns, except for people who asked for less motion. For them it's a still circle next to "Saving…", which still says what's happening.
