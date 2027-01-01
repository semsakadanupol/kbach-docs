---
title: Position
description: Put a badge on a corner, keep a header in view, cover a picture, and choose what's on top.
---

```preview mark="relative absolute -top-2 -right-2"
<div class="flex justify-center py-2">
  <div class="relative grid size-20 place-items-center rounded-2xl bg-sky-8 text-sm font-medium text-white">
    Inbox
    <span class="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-rose-6 text-xs font-semibold ring-4 ring-white dark:ring-gray-10">3</span>
  </div>
</div>
```

`absolute` lifts the badge out of the page's flow, so nothing makes room for it. `relative` on the parent makes the parent the box it's placed against. `-top-2 -right-2` puts it 8px past the top right corner.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A badge on a corner | `relative` on the parent, `absolute top-2 right-2` on the badge |
| A box that covers its parent | `absolute inset-0` |
| A header that stays at the top | `sticky top-0` |
| A button that stays on the screen | `fixed right-4 bottom-4` |
| A box on top of another | `relative z-10` |
| A menu beside its button | [`anchor` and `anchored`](/anchored-popups) |

## Five ways to place a box {#position}

| Class | Where it goes |
| :-- | :-- |
| `static` | Where the page puts it. This is the default |
| `relative` | The same, and `absolute` children are placed against it |
| `absolute` | Against the nearest parent that isn't `static` |
| `fixed` | Against the window, so it stays when you scroll |
| `sticky` | With the page, until it reaches an edge. Then it stays there |

::classes static relative absolute fixed sticky

> [!WARNING] It landed in the wrong place?
> The parent has no `relative`, so an `absolute` box used one further out, often the whole page.

### Stay in view {#sticky}

`sticky` needs an edge to stick to. Scroll this box:

```preview mark="sticky top-0"
<div class="h-40 overflow-y-auto rounded-lg bg-gray-2 text-sm text-gray-12 dark:(bg-gray-9 text-gray-2)" tabindex="0">
  <p class="sticky top-0 bg-sky-8 px-4 py-2 font-semibold text-white">A</p>
  <p class="p-4">Angkor Wat</p>
  <p class="p-4">Angkor Thom</p>
  <p class="sticky top-0 bg-sky-8 px-4 py-2 font-semibold text-white">B</p>
  <p class="p-4">Banteay Srei</p>
  <p class="p-4">Bayon</p>
  <p class="p-4">Beng Mealea</p>
</div>
```

A parent with `overflow-hidden` or `overflow-auto` takes over: the box sticks inside that parent, not in the window.

## How far from each edge {#inset}

```preview mark="inset-0 inset-x-0 inset-y-0 inset-4 bottom-0"
<div class="flex flex-wrap gap-4">
  <div class="relative size-20 overflow-hidden rounded-lg bg-gray-3 dark:bg-gray-8"><div class="absolute inset-0 bg-sky-8"></div></div>
  <div class="relative size-20 overflow-hidden rounded-lg bg-gray-3 dark:bg-gray-8"><div class="absolute inset-x-0 bottom-0 h-6 bg-sky-8"></div></div>
  <div class="relative size-20 overflow-hidden rounded-lg bg-gray-3 dark:bg-gray-8"><div class="absolute inset-y-0 left-0 w-6 bg-sky-8"></div></div>
  <div class="relative size-20 overflow-hidden rounded-lg bg-gray-3 dark:bg-gray-8"><div class="absolute inset-4 rounded bg-sky-8"></div></div>
</div>
```

`inset-0` sets all four sides, `inset-x-*` left and right, and `inset-y-*` top and bottom. The numbers are the [spacing scale](/spacing#scale), and fractions work too: `top-1/2`.

`start-*` and `end-*` are left and right, swapped in right-to-left languages.

::classes inset-0 inset-x-0 inset-y-0 inset-4 inset-1/2 inset-full inset-auto top-0 top-4 top-1/2 right-0 bottom-0 left-0 left-full start-0 end-4 inset-s-0 inset-e-4 inset-bs-2 inset-be-px -top-2 top-[3px]

## Which one is on top {#z-index}

The box that comes later in the HTML. `z-*` changes that, and a higher number wins:

```preview mark="z-30 z-20 z-10"
<div class="flex -space-x-4 font-semibold text-white">
  <div class="z-30 grid size-16 place-items-center rounded-full bg-sky-8 ring-4 ring-white dark:ring-gray-10">30</div>
  <div class="z-20 grid size-16 place-items-center rounded-full bg-indigo-7 ring-4 ring-white dark:ring-gray-10">20</div>
  <div class="z-10 grid size-16 place-items-center rounded-full bg-gray-8 ring-4 ring-white dark:ring-gray-10">10</div>
</div>
```

It works on the children of a flex or grid parent, and on any box that isn't `static`. On a plain box it does nothing: add `relative`.

::classes z-0 z-10 z-20 z-30 z-40 z-50 z-auto -z-10 z-[100]

### Keep numbers inside a box {#isolation}

`isolate` makes the numbers inside a box count only there. Use it when a `-z-10` background slips behind the whole page and not just behind its card.

::classes isolate isolation-auto

## On React Native {#react-native}

`relative`, `absolute`, the edges and `z-*` work. `fixed` and `sticky` don't: put a fixed bar outside the `ScrollView`, and use its `stickyHeaderIndices` for a header.

## Example: a photo card {#putting-it-together}

```preview mark="relative absolute inset-x-0 bottom-0 top-3 left-3"
<div class="relative h-48 max-w-xs overflow-hidden rounded-2xl bg-linear-to-br from-sky-5 to-indigo-7">
  <span class="absolute top-3 left-3 rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-gray-12">New</span>
  <div class="absolute inset-x-0 bottom-0 bg-black/60 p-4 text-white">
    <p class="font-semibold">Sunrise over the river</p>
    <p class="text-sm">Kampot, Cambodia</p>
  </div>
</div>
```
