---
title: Transitions
nav: Transitions
description: Make a change take a moment, choose how it speeds up and slows down, and show that something is loading.
---

```preview mark="transition hover:bg-indigo-8 hover:-translate-y-1"
<button class="rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white transition hover:-translate-y-1 hover:bg-indigo-8" type="button">Point at me</button>
```

Without `transition`, the button would jump to its new color and place. With it, the change takes 150 milliseconds. Put it on the element itself, not behind `hover:`.

> [!NOTE]
> Transitions and animations are web only. In a phone app, use React Native's `Animated` or Reanimated.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A smooth hover | `transition` |
| It slower | `transition duration-300` |
| A panel that settles into place | `ease-out` |
| A springy pop | `ease-spring duration-500` |
| A spinner | `animate-spin` |
| Something to fade in when it appears | [`animate-fade-in-up`](/ready-made-animations) |

## What changes smoothly {#transition-property}

| Class | What |
| :-- | :-- |
| `transition` | Colors, opacity, shadows and transforms. The usual choice |
| `transition-colors` `transition-opacity` `transition-shadow` `transition-transform` | Only that |
| `transition-all` | Everything that can, sizes included |
| `transition-none` | Nothing |

::classes transition transition-all transition-colors transition-opacity transition-shadow transition-transform transition-none transition-[height]

## How long {#transition-duration}

In milliseconds. 100 to 200 for a button, 300 to 500 for a panel. Longer feels slow. Point at each:

```preview mark="duration-150 duration-500 duration-1000"
<div class="grid grid-cols-3 gap-3 text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-8 py-4 transition duration-150 hover:bg-indigo-7">150</div>
  <div class="rounded-lg bg-sky-8 py-4 transition duration-500 hover:bg-indigo-7">500</div>
  <div class="rounded-lg bg-sky-8 py-4 transition duration-1000 hover:bg-indigo-7">1000</div>
</div>
```

::classes duration-0 duration-75 duration-100 duration-150 duration-200 duration-300 duration-500 duration-700 duration-1000 duration-[2s] duration-initial

### Wait first {#transition-delay}

::classes delay-0 delay-75 delay-150 delay-300 delay-700 delay-1000

## How it speeds up {#transition-timing-function}

All of these take 700ms. Point at the box:

```preview mark="ease-linear ease-in ease-out ease-in-out ease-spring ease-bounce"
<div class="group space-y-2 rounded-xl bg-gray-2 p-4 text-xs font-medium text-white dark:bg-gray-9">
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-linear group-hover:w-4/5">linear</div>
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-in group-hover:w-4/5">in</div>
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-out group-hover:w-4/5">out</div>
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-in-out group-hover:w-4/5">in-out</div>
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-spring group-hover:w-4/5">spring</div>
  <div class="w-24 rounded-md bg-sky-8 px-2 py-1 transition-all duration-700 ease-bounce group-hover:w-4/5">bounce</div>
</div>
```

- **`ease-out`** for things that arrive, **`ease-in`** for things that leave, **`ease-in-out`** for things that move from one place to another.
- **`-back`** goes a little too far and returns, and **`-expo`** is sharper.
- **`ease-spring`** needs 500ms or more. Use it on movement: a color can't go past its end.

::classes ease-linear ease-in ease-out ease-in-out ease-in-back ease-out-back ease-in-out-back ease-in-expo ease-out-expo ease-in-out-expo ease-spring ease-elastic ease-bounce ease-initial ease-[cubic-bezier(0.22,1,0.36,1)]

## Something is loading {#animation}

An animation runs by itself. These four are the everyday ones:

```preview mark="animate-spin animate-ping animate-pulse animate-bounce"
<div class="flex flex-wrap items-center gap-10 text-sky-8">
  <svg viewBox="0 0 24 24" class="size-8 fill-none stroke-current stroke-3 animate-spin"><path d="M12 3a9 9 0 1 0 9 9"/></svg>
  <span class="relative flex size-4"><span class="absolute size-full animate-ping rounded-full bg-sky-5"></span><span class="relative size-full rounded-full bg-sky-8"></span></span>
  <div class="h-4 w-32 animate-pulse rounded bg-gray-4 dark:bg-gray-7"></div>
  <kb-icon name="arrow-down" class="size-8 animate-bounce"></kb-icon>
</div>
```

A spinner, a "something new" dot, a placeholder, and "there's more below".

::classes animate-spin animate-ping animate-pulse animate-bounce animate-none

About fifty more are on [Ready-made animations](/ready-made-animations), and [your own](/animations) goes in the config.

## For people who want less motion {#reduced-motion}

Movement on a screen makes some people dizzy, so phones and computers have a setting to reduce it. `motion-safe:` moves only for people who haven't turned it on:

```html
<div class="motion-safe:animate-bounce">…</div>
```

Use it on anything that moves for decoration. A color that fades is fine for everyone. `motion-reduce:` is the opposite, for what those people should get.

> [!WARNING] It won't stop?
> A `motion-safe:` class wins over one without it. To stop it on press, write `motion-safe:active:animate-none`.

## Fade something out before it's hidden {#transition-behavior}

`hidden` works at once, so there's no time to fade. `transition-discrete` waits until the fade is over.

::classes transition-normal transition-discrete
