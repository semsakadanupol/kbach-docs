---
title: Overflow
description: Decide what happens when the content is bigger than its box. Cut it off, or let it scroll.
---

```preview mark="overflow-hidden overflow-y-auto"
<div class="grid gap-4 text-sm text-gray-12 sm:grid-cols-2 dark:text-gray-2">
  <div class="h-24 overflow-hidden rounded-lg bg-gray-2 p-3 dark:bg-gray-9">
    <p class="font-semibold">Cut off</p>
    <p>This box is 96px tall and its text is longer than that. The part that doesn't fit is not shown, and there's no way to reach it, so use this one for pictures.</p>
  </div>
  <div class="h-24 overflow-y-auto rounded-lg bg-gray-2 p-3 dark:bg-gray-9" tabindex="0">
    <p class="font-semibold">Scrolls</p>
    <p>This box is just as tall. The part that doesn't fit is still here: scroll down inside the box to read the rest. That's the one for text, lists and tables.</p>
  </div>
</div>
```

With no class, content that doesn't fit spills out over whatever is next.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A list that scrolls | `max-h-64 overflow-y-auto` |
| A wide table that scrolls on a phone | `overflow-x-auto` on a box around it |
| A picture cut to a card's round corners | `overflow-hidden` on the card |
| The page behind to stay still | `overscroll-contain` |
| One line of text that ends with … | [`truncate`](/text-wrapping#truncate) |

## Cut off or scroll {#overflow}

| Class | What doesn't fit… |
| :-- | :-- |
| `overflow-visible` | Spills out. This is the default |
| `overflow-hidden` | Is cut off |
| `overflow-auto` | Scrolls. The scrollbar shows only when there's something to scroll |
| `overflow-scroll` | Scrolls, with the scrollbar always there |

Add `x` or `y` for one direction, like `overflow-x-auto`. The box needs a height, or a [limit](/sizing#min-and-max-height), before it can scroll down.

::classes overflow-auto overflow-hidden overflow-clip overflow-visible overflow-scroll overflow-x-auto overflow-y-auto overflow-y-scroll

> [!TIP] Reach it with the keyboard
> Give a scrolling box `tabindex="0"`, so the arrow keys can scroll it.

## Keep the page behind still {#overscroll-behavior}

At the end of a menu or a chat, one more scroll moves the page behind it. `overscroll-contain` stops that:

```preview mark="overscroll-contain"
<div class="h-28 max-w-xs overflow-y-auto overscroll-contain rounded-lg bg-gray-2 p-3 text-sm text-gray-12 dark:(bg-gray-9 text-gray-2)" tabindex="0">
  <p class="py-2">Scroll to the end of this box</p>
  <p class="py-2">and keep going.</p>
  <p class="py-2">The page doesn't move.</p>
  <p class="py-2">The end.</p>
</div>
```

::classes overscroll-auto overscroll-contain overscroll-none overscroll-y-contain overscroll-x-none

Scrolling that stops on each card, a smooth scroll and the scroll bar's look are on [Scrolling](/scrolling).

## A box on its own {#contain}

On a very long page, the browser works out everything again after each small change. `contain-content` promises that nothing in this box changes what's outside it, so the browser can skip the rest.

Use it on things like the messages of a chat. It also cuts off what reaches past the box, as `overflow-clip` does. If your page isn't slow, you don't need it.

::classes contain-none contain-content contain-strict contain-size contain-inline-size contain-layout contain-paint contain-style

## On React Native {#react-native}

`overflow-hidden` works. Nothing scrolls by itself: use a `ScrollView` or a `FlatList`.
