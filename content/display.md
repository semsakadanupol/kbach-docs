---
title: Display
description: Show a box, hide it, let it sit in a line of text, or keep a page from getting too wide.
---

```preview mark="hidden sm:block sm:hidden"
<div class="text-center text-sm font-medium text-white">
  <div class="rounded-lg bg-gray-8 py-3 sm:hidden">This screen is under 640px</div>
  <div class="hidden rounded-lg bg-sky-8 py-3 sm:block">This screen is 640px or wider</div>
</div>
```

`hidden` takes a box away. `sm:block` brings it back from 640px up. Choose **Phone** above it to see the other one.

## Find the class you need {#i-want-to}

| I want to… | Use |
| :-- | :-- |
| Hide it, and close the gap | `hidden` |
| Hide it, but keep its place | `invisible` |
| Hide it from sight, not from screen readers | [`sr-only`](/accessibility) |
| Show it only on wide screens | `hidden md:block` |
| Show it only on phones | `md:hidden` |
| Give a word in a sentence padding | `inline-block` |
| Put children in a row or a grid | [`flex`](/flexbox), [`grid`](/grid) |
| Keep a page from getting too wide | `container mx-auto px-4` |

## Block or inline {#display}

A **block** takes a line of its own, like a paragraph. An **inline** box sits in a line of text, like a word:

```preview mark="inline inline-block block"
<div class="space-y-3 leading-8 text-gray-12 dark:text-gray-2">
  <p>A label can sit <span class="inline rounded-md bg-gray-3 px-2 dark:bg-gray-8">inline</span> with the words around it, or be an <span class="inline-block rounded-md bg-sky-8 px-3 py-1 text-white">inline-block</span> that makes room for its padding.</p>
  <span class="block rounded-md bg-sky-8 px-3 py-1 text-white">block takes the whole line</span>
</div>
```

`contents` draws no box at all: its children act as if they belonged to its parent.

::classes hidden block inline-block inline flex inline-flex grid inline-grid flow-root contents list-item table inline-table table-row table-cell table-caption

## Hide it, but keep its place {#visibility}

```preview mark="invisible"
<div class="flex gap-3 text-sm font-medium text-white">
  <div class="rounded-lg bg-sky-8 px-4 py-3">One</div>
  <div class="invisible rounded-lg bg-sky-8 px-4 py-3">Two</div>
  <div class="rounded-lg bg-sky-8 px-4 py-3">Three</div>
</div>
```

"Two" is there but not drawn. With `hidden`, "Three" would move into its place.

::classes visible invisible collapse

## Keep a page from getting too wide {#container}

`container` fills a phone. On a wider screen it's as wide as the last [screen size](/screens) reached: 640px, then 768px, and so on. Center it, and keep the text off the edges:

```html
<main class="container mx-auto px-4">…</main>
```

::classes container

Set the centering and the padding once for the whole project on [Container](/container).

## Does the size include the padding? {#box-sizing}

Yes. `w-40 p-4` is 160px wide in all, because Kbach's reset gives every element `box-border`. `box-content` adds the padding on top.

::classes box-border box-content

## On React Native {#react-native}

`hidden` and `flex` work, and so does `contents`. There's no inline box: put a `<Text>` inside a `<Text>` to style a word.
