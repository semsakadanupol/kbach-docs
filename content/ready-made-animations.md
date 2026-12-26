---
title: Ready-made animations
description: About fifty built-in animations to fade, slide, pop, shake and shimmer things, with classes for speed, delay, repeat, lists that arrive one by one, and animations driven by scrolling.
---

Kbach comes with about fifty animations, each one a class. You don't write any keyframes, and there's no config to fill in.

```html
<div class="motion-safe:animate-fade-in-up">Welcome</div>
```

Read it as: when this box appears, it fades in while moving up into its place, unless the person has asked for less motion.

Other classes change how an animation plays. They go next to it, in any order:

```html
<div class="motion-safe:animate-fade-in-up animate-delay-200 animate-duration-700">Welcome</div>
```

The same animation, starting 200 milliseconds later and taking 700 (0.7 seconds).

Animations are web only. To make your own, see [Custom animations](/animations).

## I want to… {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Bring something in gently | `animate-fade-in-up` |
| Open a dialog | `animate-zoom-in` or `animate-pop-in` |
| Slide a panel in from the right | `animate-slide-in-left` |
| Say "that's wrong" on a field | `animate-shake` |
| Show that something is loading | `animate-spin`, or `animate-shimmer` on a gray box |
| Bring a list in one row at a time | `stagger-100` on the list, an entrance on each row |
| Play it when the reader scrolls to it | `animate-on-view` |

## Entrances

They play once, when the element appears, and end with the element as you styled it. Point at a box to play it, or tap it:

```preview
<div class="grid grid-cols-2 gap-3 text-center font-mono text-xs text-white sm:grid-cols-4">
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-sky-6 py-5 motion-safe:(group-hover:animate-fade-in group-active:animate-fade-in)">fade-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-sky-6 py-5 motion-safe:(group-hover:animate-fade-in-up group-active:animate-fade-in-up)">fade-in-up</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-sky-6 py-5 motion-safe:(group-hover:animate-fade-in-left group-active:animate-fade-in-left)">fade-in-left</div></div>
  <div class="group overflow-hidden rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-sky-6 py-5 motion-safe:(group-hover:animate-slide-in-up group-active:animate-slide-in-up)">slide-in-up</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-violet-6 py-5 motion-safe:(group-hover:animate-zoom-in group-active:animate-zoom-in)">zoom-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-violet-6 py-5 motion-safe:(group-hover:animate-pop-in group-active:animate-pop-in)">pop-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-violet-6 py-5 motion-safe:(group-hover:animate-bounce-in group-active:animate-bounce-in)">bounce-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-violet-6 py-5 motion-safe:(group-hover:animate-blur-in group-active:animate-blur-in)">blur-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-pink-6 py-5 motion-safe:(group-hover:animate-rotate-in group-active:animate-rotate-in)">rotate-in</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-pink-6 py-5 motion-safe:(group-hover:animate-flip-in-x group-active:animate-flip-in-x)">flip-in-x</div></div>
  <div class="group rounded-lg bg-gray-1 p-2 dark:bg-gray-9"><div class="rounded-md bg-pink-6 py-5 motion-safe:(group-hover:animate-flip-in-y group-active:animate-flip-in-y)">flip-in-y</div></div>
</div>
```

`up`, `down`, `left` and `right` are the way the element **moves**. So `animate-fade-in-up` starts a little lower and rises, and `animate-slide-in-left` comes from the right.

| Kind | Classes |
| :-- | :-- |
| Fade | `animate-fade-in` `animate-fade-in-up` `animate-fade-in-down` `animate-fade-in-left` `animate-fade-in-right` |
| Slide | `animate-slide-in-up` `animate-slide-in-down` `animate-slide-in-left` `animate-slide-in-right` |
| Grow | `animate-zoom-in` `animate-pop-in` `animate-bounce-in` |
| Others | `animate-blur-in` `animate-rotate-in` `animate-flip-in-x` `animate-flip-in-y` |

A fade moves 16px and a slide the whole width or height of the element. They take 500ms.

## Exits

The same ones, the other way round: `-out` in place of `-in`. They play once and leave the element where it ended, invisible or off to the side. They don't remove it from the page; your code does that when the animation is over.

| Kind | Classes |
| :-- | :-- |
| Fade | `animate-fade-out` `animate-fade-out-up` `animate-fade-out-down` `animate-fade-out-left` `animate-fade-out-right` |
| Slide | `animate-slide-out-up` `animate-slide-out-down` `animate-slide-out-left` `animate-slide-out-right` |
| Shrink | `animate-zoom-out` `animate-pop-out` |
| Others | `animate-blur-out` `animate-rotate-out` `animate-flip-out-x` `animate-flip-out-y` |

They take 300ms: leaving should feel quicker than arriving.

## Getting attention

They play once, then the element is as it was:

```preview
<div class="flex flex-wrap gap-3 font-mono text-xs text-white">
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-shake active:animate-shake)">shake</button>
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-nod active:animate-nod)">nod</button>
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-swing active:animate-swing)">swing</button>
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-wobble active:animate-wobble)">wobble</button>
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-jelly active:animate-jelly)">jelly</button>
  <button class="rounded-lg bg-rose-7 px-4 py-3 motion-safe:(hover:animate-tada active:animate-tada)">tada</button>
</div>
```

There's also `animate-wiggle`, a small turn left and right, and `animate-flash`, which blinks twice. Add `animate-infinite` to keep one going, but think twice: something that never stops moving is hard to read next to.

## Loops

They run until you stop them:

```preview
<div class="flex flex-wrap items-center gap-8 text-sky-6">
  <svg viewBox="0 0 24 24" fill="none" class="size-8 motion-safe:animate-spin"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/><path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>
  <div class="grid size-14 place-items-center rounded-xl bg-sky-6 font-mono text-xs text-white motion-safe:animate-float">float</div>
  <div class="grid size-14 place-items-center rounded-full bg-violet-6 font-mono text-[0.65rem] text-white motion-safe:animate-breathe">breathe</div>
  <svg viewBox="0 0 24 24" fill="currentColor" class="size-9 text-rose-6 motion-safe:animate-heartbeat"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>
  <span class="text-4xl motion-safe:animate-wave">👋</span>
</div>
```

| Class | What it does | Good for |
| :-- | :-- | :-- |
| `animate-spin` | Turns round and round | A loading icon |
| `animate-ping` | A ring grows and fades | A "something new" dot |
| `animate-pulse` | Fades in and out | A placeholder |
| `animate-bounce` | Jumps up and down | A "scroll down" arrow |
| `animate-float` | Drifts up and down | A picture on a landing page |
| `animate-breathe`, `animate-heartbeat` | Grows and shrinks, slowly or like a pulse | A record or like button |
| `animate-wave` | Waves like a hand | 👋 |
| `animate-blink` | On, off, on, off | A text cursor |
| `animate-marquee`, `animate-marquee-y` | Slides by half its length | A row of logos that never ends |
| `animate-progress` | Slides across its parent | A bar when you don't know how long it takes |
| `animate-shimmer` | A band of light passes over | A placeholder |
| `animate-gradient` | Moves the element's gradient | A button or a heading |

Four of them need a certain element around or inside them:

```preview
<div class="space-y-5">
  <div class="space-y-2">
    <div class="h-4 w-3/4 rounded bg-gray-3 motion-safe:animate-shimmer dark:bg-gray-8"></div>
    <div class="h-4 w-1/2 rounded bg-gray-3 motion-safe:animate-shimmer dark:bg-gray-8"></div>
  </div>
  <div class="h-1.5 overflow-hidden rounded-full bg-gray-3 dark:bg-gray-8"><div class="h-full w-1/3 rounded-full bg-sky-6 motion-safe:animate-progress"></div></div>
  <div class="overflow-hidden mask-x-from-85%">
    <div class="flex w-max font-semibold text-gray-8 motion-safe:animate-marquee dark:text-gray-3">
      <span class="px-6">Vite</span><span class="px-6">Next.js</span><span class="px-6">React</span><span class="px-6">Expo</span><span class="px-6">HTML</span><span class="px-6">Android</span><span class="px-6">iOS</span>
      <span class="px-6">Vite</span><span class="px-6">Next.js</span><span class="px-6">React</span><span class="px-6">Expo</span><span class="px-6">HTML</span><span class="px-6">Android</span><span class="px-6">iOS</span>
    </div>
  </div>
  <div class="rounded-xl bg-linear-to-r from-sky-6 via-violet-6 to-pink-6 py-4 text-center font-semibold text-white motion-safe:animate-gradient">animate-gradient</div>
</div>
```

- **`animate-shimmer`** goes on a box with a background color. The band is a tint of the box's text color, so it shows in light and dark mode. Pick your own with `[--kb-animate-shimmer:white]`.
- **`animate-progress`** goes on a bar a third as wide as its parent (`w-1/3`), and the parent has `overflow-hidden`.
- **`animate-marquee`** goes on a row with `flex w-max` that holds its content **twice**, inside a box with `overflow-hidden`. It moves by half, so the second copy ends up where the first one began.
- **`animate-gradient`** goes on an element with a gradient of its own.

## Speed, delay and repeat {#options}

| Class | What it sets |
| :-- | :-- |
| `animate-duration-700` | How long one round takes, in milliseconds |
| `animate-delay-200` | How long it waits first. `-animate-delay-200` starts it 200ms in |
| `animate-ease-spring` | How the speed changes: any [`ease-*`](/transitions-animation#transition-timing-function) name |
| `animate-once`, `animate-twice`, `animate-repeat-3`, `animate-infinite` | How many times |
| `animate-reverse`, `animate-alternate` | Backwards, or there and back |
| `animate-distance-8` | How far a fade, slide or float moves, on the spacing scale |
| `animate-scale-50` | The size a zoom or pop starts from, in percent |
| `animate-paused`, `animate-running` | Stop where it is, and go on |
| `animate-fill-none`, `animate-fill-forwards` … | How it looks before it starts and after it ends |

::classes animate-duration-300 animate-duration-700 animate-duration-[1.2s] animate-delay-200 -animate-delay-200 animate-ease-linear animate-ease-spring animate-ease-out-back animate-once animate-twice animate-repeat-3 animate-infinite animate-normal animate-reverse animate-alternate animate-alternate-reverse animate-distance-8 animate-distance-[50%] animate-scale-50 animate-paused animate-running animate-fill-none animate-fill-forwards animate-fill-backwards animate-fill-both

They work with animations from your config too, and need no `motion-safe:` of their own: without an animation they do nothing. Under a variant they change only that case: `hover:animate-paused` stops a marquee while someone reads it.

```html
<div class="flex w-max motion-safe:animate-marquee animate-duration-[40s] hover:animate-paused">…</div>
```

## A list, one by one: stagger {#stagger}

`stagger-100` on the **parent** makes each child start 100 milliseconds after the one before it. The children have the animation:

```preview
<ul class="group max-w-sm space-y-2 stagger-100">
  <li class="rounded-lg bg-indigo-6 px-4 py-3 text-sm font-medium text-white motion-safe:(animate-fade-in-up group-hover:animate-fade-in-left group-active:animate-fade-in-left)">Point at the list</li>
  <li class="rounded-lg bg-indigo-6 px-4 py-3 text-sm font-medium text-white motion-safe:(animate-fade-in-up group-hover:animate-fade-in-left group-active:animate-fade-in-left)">to play it again.</li>
  <li class="rounded-lg bg-indigo-6 px-4 py-3 text-sm font-medium text-white motion-safe:(animate-fade-in-up group-hover:animate-fade-in-left group-active:animate-fade-in-left)">Each row waits</li>
  <li class="rounded-lg bg-indigo-6 px-4 py-3 text-sm font-medium text-white motion-safe:(animate-fade-in-up group-hover:animate-fade-in-left group-active:animate-fade-in-left)">100ms longer.</li>
</ul>
```

```html
<ul class="stagger-100">
  <li class="motion-safe:animate-fade-in-up">…</li>
  <li class="motion-safe:animate-fade-in-up">…</li>
</ul>
```

`stagger-reverse-100` starts with the last child. The first twelve children each get their turn, and any more start together right after them, so a long list doesn't keep the reader waiting.

::classes stagger-50 stagger-100 stagger-200 stagger-[80ms] stagger-reverse-100

## While scrolling {#scrolling}

`animate-on-view` ties the element's animation to its place on the screen. It plays as the element scrolls in, and runs backwards when it scrolls out the same way:

```preview
<div class="h-56 space-y-4 overflow-y-auto rounded-xl bg-gray-1 p-4 dark:bg-gray-9">
  <p class="py-10 text-center text-sm text-gray-8 dark:text-gray-3">Scroll this box ↓</p>
  <div class="rounded-lg bg-sky-6 p-6 text-center font-semibold text-white motion-safe:(animate-fade-in-up animate-on-view)">fade-in-up</div>
  <div class="rounded-lg bg-violet-6 p-6 text-center font-semibold text-white motion-safe:(animate-zoom-in animate-on-view)">zoom-in</div>
  <div class="rounded-lg bg-pink-6 p-6 text-center font-semibold text-white motion-safe:(animate-fade-in-left animate-on-view)">fade-in-left</div>
  <div class="rounded-lg bg-amber-7 p-6 text-center font-semibold text-white motion-safe:(animate-blur-in animate-on-view)">blur-in</div>
</div>
```

```html
<section class="motion-safe:(animate-fade-in-up animate-on-view)">…</section>
```

| Class | The animation follows |
| :-- | :-- |
| `animate-on-view` | The element, as it scrolls into the screen (or its scrolling box) |
| `animate-on-scroll` | The scrolling box around it, from its top to its end |
| `animate-on-scroll-page` | The whole page: a reading-progress bar |
| `animate-on-view-x`, `animate-on-scroll-x` | The same, for sideways scrolling |
| `animate-range-entry` `animate-range-exit` `animate-range-cover` `animate-range-contain` | Which part of the way through `animate-on-view` uses: only while coming in, only while leaving, or all of it |

::classes animate-on-view animate-on-view-x animate-on-scroll animate-on-scroll-x animate-on-scroll-page animate-range-entry animate-range-exit animate-range-cover animate-range-contain animate-range-[entry_0%_cover_50%]

The scroll position decides how far along the animation is, so leave out `animate-duration-*`, `animate-delay-*` and `stagger-*` here.

Chrome, Edge and Safari can do this. In a browser that can't yet, like Firefox, the animation plays once when the page opens, like any other entrance, and nothing stays hidden.

## Putting it together {#putting-it-together}

A sign-in form that rises into place, one field after another, and shakes its message when something is wrong:

```preview
<form class="mx-auto max-w-xs space-y-3 rounded-2xl bg-white p-6 shadow-lg stagger-100 dark:bg-gray-10">
  <h3 class="text-lg font-semibold text-gray-12 motion-safe:animate-fade-in-up dark:text-white">Welcome back</h3>
  <input class="w-full rounded-lg border border-gray-4 bg-transparent px-3 py-2 text-sm motion-safe:animate-fade-in-up dark:border-gray-8" placeholder="Email" />
  <p class="text-sm font-medium text-rose-7 motion-safe:animate-shake dark:text-rose-4" role="alert">That password isn't right.</p>
  <button type="button" class="w-full rounded-lg bg-indigo-6 py-2 text-center text-sm font-semibold text-white motion-safe:animate-fade-in-up hover:bg-indigo-7 active:bg-indigo-8">Sign in</button>
</form>
```

```html
<form class="stagger-100">
  <h3 class="motion-safe:animate-fade-in-up">Welcome back</h3>
  <input class="motion-safe:animate-fade-in-up" />
  <p class="motion-safe:animate-shake" role="alert">That password isn't right.</p>
  <button class="motion-safe:animate-fade-in-up">Sign in</button>
</form>
```

## Common mistakes {#common-mistakes}

- **No `motion-safe:`.** Movement makes some people dizzy or sick, and they've turned it off in their system settings. `motion-safe:` listens to them.
- **`stagger-100` on the children.** It goes on their parent.
- **Two animations on one element.** `animate-fade-in animate-shake` plays only one of them, since both set the same CSS property. Put one on a box inside.
- **`up` and `down` the wrong way round.** They're the direction of the movement, not where it comes from.
- **Your own name for a built-in.** If your config has an `animation` called `shake`, `animate-shake` is yours. That's fine, as long as you mean it.

## Recap {#recap}

- An entrance ends in `-in`, an exit in `-out`; the rest get attention once, or loop.
- `animate-duration-*`, `animate-delay-*`, `animate-ease-*` and friends change how it plays.
- `stagger-100` on the parent brings children in one by one.
- `animate-on-view` plays it by scrolling.
- Put `motion-safe:` in front of anything that moves.
