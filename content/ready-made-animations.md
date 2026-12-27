---
title: Ready-made animations
description: About fifty animations, each one a class. Things that arrive, leave, ask for attention, or show that something is loading.
---

```preview replay mark="motion-safe:animate-fade-in-up stagger-150"
<ul class="max-w-sm space-y-2 text-sm font-medium text-white stagger-150">
  <li class="rounded-lg bg-sky-8 px-4 py-3 motion-safe:animate-fade-in-up">This list arrives</li>
  <li class="rounded-lg bg-sky-8 px-4 py-3 motion-safe:animate-fade-in-up">when you see it,</li>
  <li class="rounded-lg bg-sky-8 px-4 py-3 motion-safe:animate-fade-in-up">one row at a time.</li>
</ul>
```

`animate-fade-in-up` plays when the element appears. `stagger-150` on the parent starts each child 150 milliseconds after the one before. Keep [`motion-safe:`](/transitions-animation#reduced-motion) in front, for people who asked for less motion.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Something to arrive gently | `animate-fade-in-up` |
| A dialog to open | `animate-zoom-in`, `animate-pop-in` |
| A panel to come in from the right | `animate-slide-in-left` |
| "That's wrong" on a field | `animate-shake` |
| A gray box while something loads | `animate-shimmer` |
| A list, one row at a time | `stagger-100` on the parent |
| To play it when it's scrolled to | `animate-on-view` |

## Arrive {#entrances}

Point at one, or tap it. Put `animate-` in front of its name:

::animations fade-in{,-up,-down,-left,-right} slide-in-{up,down,left,right} zoom-in pop-in bounce-in blur-in rotate-in flip-in-{x,y}

`up`, `down`, `left` and `right` say which way it **moves**. So `slide-in-left` comes from the right.

A slide moves by the element's own size, so put `overflow-hidden` on the box around it.

## Leave {#exits}

::animations fade-out{,-up,-down,-left,-right} slide-out-{up,down,left,right} zoom-out pop-out blur-out rotate-out flip-out-{x,y}

They take 300ms. Most entrances take 500ms.

An exit leaves the element invisible, but still in the page. Remove it in your own code when the animation ends.

## Ask for attention {#getting-attention}

Each plays once, and the element ends where it was:

::animations shake nod wiggle swing wobble jelly tada flash

### Play it while it's pointed at {#on-hover}

Put `group` on a box that stays still, and the animation on what's inside it:

```preview mark="group motion-safe:group-hover:animate-wiggle"
<button class="group rounded-lg bg-sky-8 px-5 py-3 font-semibold text-white" type="button">
  <span class="block motion-safe:group-hover:animate-wiggle">Point at me</span>
</button>
```

With `hover:animate-shake` on the button itself, the button moves away from the pointer. The hover ends, the animation stops, and it all starts again.

## Keep going {#loops}

They repeat until you take the class away. Point at one, or tap it to start and stop it:

::animations spin ping pulse bounce float breathe heartbeat wave blink

`animate-spin`, `animate-ping`, `animate-pulse` and `animate-bounce` are the ones for [loading](/transitions-animation#animation).

Five more need something around them or in them:

```preview mark="motion-safe:animate-shimmer motion-safe:animate-progress motion-safe:animate-marquee motion-safe:animate-gradient w-max overflow-hidden w-1/3"
<div class="space-y-5">
  <div class="h-4 w-3/4 rounded bg-gray-3 motion-safe:animate-shimmer dark:bg-gray-8"></div>
  <div class="h-1.5 overflow-hidden rounded-full bg-gray-3 dark:bg-gray-8">
    <div class="h-full w-1/3 rounded-full bg-sky-8 motion-safe:animate-progress"></div>
  </div>
  <div class="overflow-hidden">
    <div class="flex w-max font-semibold text-gray-8 motion-safe:animate-marquee dark:text-gray-3">
      <span class="px-6">Angkor</span><span class="px-6">Bayon</span><span class="px-6">Kampot</span><span class="px-6">Kep</span><span class="px-6">Battambang</span><span class="px-6">Pursat</span>
      <span class="px-6">Angkor</span><span class="px-6">Bayon</span><span class="px-6">Kampot</span><span class="px-6">Kep</span><span class="px-6">Battambang</span><span class="px-6">Pursat</span>
    </div>
  </div>
  <div class="rounded-xl bg-linear-to-r from-sky-6 via-violet-6 to-pink-6 py-4 text-center font-semibold text-white motion-safe:animate-gradient">gradient</div>
</div>
```

- **Shimmer:** a box with a background color.
- **Progress:** a bar with `w-1/3`, in a parent with `overflow-hidden`.
- **Marquee:** a `flex w-max` row that holds its content **twice**, in a parent with `overflow-hidden`. `animate-marquee-y` moves up instead.
- **Gradient:** an element with a gradient of its own.

## Speed, delay and repeat {#options}

These go beside the animation:

| Class | What it sets |
| :-- | :-- |
| `animate-duration-700` | How long one round takes, in milliseconds |
| `animate-delay-200` | How long it waits. A minus starts it part of the way in |
| `animate-ease-spring` | The [easing](/transitions-animation#transition-timing-function) |
| `animate-repeat-3`, `animate-infinite` | How many times |
| `animate-reverse`, `animate-alternate` | Backwards, or there and back |
| `animate-distance-8` | How far it moves, on the spacing scale |
| `animate-scale-50` | The size a zoom starts from, in percent |
| `hover:animate-paused` | Stops while it's pointed at |

::classes animate-duration-300 animate-duration-700 animate-duration-[1.2s] animate-delay-200 -animate-delay-200 animate-ease-linear animate-ease-spring animate-ease-out-back animate-once animate-twice animate-repeat-3 animate-infinite animate-normal animate-reverse animate-alternate animate-alternate-reverse animate-distance-8 animate-distance-[50%] animate-scale-50 animate-paused animate-running animate-fill-none animate-fill-forwards animate-fill-backwards animate-fill-both

## One after another {#stagger}

`stagger-*` goes on the parent, and the animation on each child. After twelve children the rest start together, so a long list doesn't keep people waiting. `stagger-reverse-100` starts from the last.

::classes stagger-50 stagger-100 stagger-200 stagger-[80ms] stagger-reverse-100

## While scrolling {#scrolling}

`animate-on-view` moves the animation with the scroll, and it's done once the whole element shows. Scroll this box, down and up:

```preview mark="motion-safe:(animate-fade-in-up animate-on-view)"
<div class="h-56 space-y-4 overflow-y-auto rounded-xl bg-gray-2 p-4 text-center font-semibold text-white dark:bg-gray-9" tabindex="0">
  <p class="py-14 text-sm text-gray-8 dark:text-gray-3">Scroll down</p>
  <div class="rounded-lg bg-sky-8 p-6 motion-safe:(animate-fade-in-up animate-on-view)">fade-in-up</div>
  <div class="rounded-lg bg-sky-8 p-6 motion-safe:(animate-zoom-in animate-on-view)">zoom-in</div>
  <div class="rounded-lg bg-sky-8 p-6 motion-safe:(animate-fade-in-left animate-on-view)">fade-in-left</div>
</div>
```

| Class | It follows |
| :-- | :-- |
| `animate-on-view` | The element, on its way into view |
| `animate-on-scroll` | The scrolling box around it, from top to end |
| `animate-on-scroll-page` | The whole page, for a reading progress bar |
| `animate-range-exit` `animate-range-cover` | Another part of the way: leaving, or all of it |

The scroll sets the speed, so duration, delay and stagger do nothing here. In a browser that's too old for this, the animation plays once when the page opens, and nothing stays hidden.

::classes animate-on-view animate-on-view-x animate-on-scroll animate-on-scroll-x animate-on-scroll-page animate-range-entry animate-range-exit animate-range-cover animate-range-contain animate-range-[entry_0%_cover_50%]

## It doesn't play {#common-mistakes}

- **It stops and starts while you point at it.** It moves away from the pointer: [put it on a box inside](#on-hover).
- **Two animations on one element.** Only one plays. Put the other on a box inside.
- **`stagger-100` on the children.** It goes on their parent.
- **Your device asks for less motion.** Then `motion-safe:` keeps it still, as it should.
