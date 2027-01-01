---
title: Sizing
description: Say how wide and how tall a box is, or give it limits and let it size itself.
---

```preview mark="w-32 w-1/2 w-full"
<div class="space-y-3 text-center text-sm font-medium text-white">
  <div class="w-32 rounded-lg bg-sky-8 py-3">w-32</div>
  <div class="w-1/2 rounded-lg bg-sky-8 py-3">w-1/2</div>
  <div class="w-full rounded-lg bg-sky-8 py-3">w-full</div>
</div>
```

`w-32` is always 128px. `w-1/2` is half of its parent, and `w-full` is all of it.

Most boxes don't need a size. A `<div>` is already as wide as its parent and as tall as its content. Add a class when you want something else.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| An exact size | `w-32`, `h-10` |
| A square or a circle | `size-10` |
| As wide as its content | `w-fit` |
| As wide as its parent | `w-full` |
| Part of its parent | `w-1/2`, `w-1/3` |
| Never wider than this | `max-w-md` |
| Text that's easy to read | `max-w-prose` |
| At least as tall as the window | `min-h-screen` |
| To fill what's left of a row | [`flex-1`](/flexbox#share) |

## Values {#values}

Every class on this page takes these, besides `full` and `fit`:

| Value | Example | Size |
| :-- | :-- | :-- |
| A number | `w-16` | The number × 4px, so 64px. Every number works |
| A fraction | `w-1/3` | That part of the parent |
| A name, from `3xs` to `7xl` | `w-xs` | `xs` is 20rem (320px), `7xl` is 80rem (1280px) |
| Your own | `w-[30ch]` | Any CSS size, in brackets |

## Width {#width}

The three you'll use most are fixed, fit and fill:

```preview mark="w-40 w-fit w-full"
<div class="space-y-3 text-center text-sm font-semibold text-white">
  <button class="block w-40 rounded-lg bg-sky-8 px-4 py-2.5">Save</button>
  <button class="block w-fit rounded-lg bg-sky-8 px-4 py-2.5">Save</button>
  <button class="block w-full rounded-lg bg-sky-8 px-4 py-2.5">Save</button>
</div>
```

- **Fixed**, `w-40`: 160px, whatever the label says.
- **Fit**, `w-fit`: the label and its padding, no more.
- **Fill**, `w-full`: the whole width, a good choice for the main button on a phone.

::classes w-4 w-16 w-64 w-px w-1/2 w-1/3 w-2/3 w-full w-fit w-min w-max w-auto w-screen w-3xs w-xs w-md w-7xl w-[32rem]

## Limit the width {#min-and-max-width}

`max-w-*` is often better than a fixed width. The box fills a small screen, and stops growing on a big one:

```preview mark="max-w-xs mx-auto"
<div class="mx-auto max-w-xs rounded-xl bg-white p-5 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <p class="font-semibold text-gray-12 dark:text-white">Never wider than 320px</p>
  <p class="mt-1 text-sm text-gray-8 dark:text-gray-4">On a narrower screen, this card shrinks with it.</p>
</div>
```

`mx-auto` puts it in the middle. `min-w-*` is the opposite: it stops a box from getting too narrow.

::classes max-w-xs max-w-md max-w-3xl max-w-prose max-w-full max-w-none max-w-[50ch] min-w-0 min-w-full min-w-xs min-w-[20rem]

### Long text that won't shrink {#truncate}

A flex child won't get narrower than its content, so one long line can push a row off the screen. `min-w-0` lets it shrink, and `truncate` then ends the line with `…`:

```preview mark="min-w-0 truncate"
<div class="flex max-w-xs items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <div class="size-10 shrink-0 rounded-full bg-sky-6"></div>
  <div class="min-w-0">
    <p class="truncate font-medium text-gray-12 dark:text-white">Quarterly report, final version 3.pdf</p>
    <p class="text-sm text-gray-7 dark:text-gray-4">2.4 MB</p>
  </div>
</div>
```

## Height {#height}

A box grows with its content, so set a height only for things like bars, icons and pictures.

```preview mark="h-1/4 h-1/2 h-3/4 h-full h-32"
<div class="flex h-32 items-end gap-3">
  <div class="h-1/4 w-10 rounded-md bg-sky-8"></div>
  <div class="h-1/2 w-10 rounded-md bg-sky-8"></div>
  <div class="h-3/4 w-10 rounded-md bg-sky-8"></div>
  <div class="h-full w-10 rounded-md bg-sky-8"></div>
</div>
```

> [!WARNING] Your h-full does nothing?
> A fraction needs a parent with a height of its own. Here that's `h-32` on the row.

::classes h-4 h-16 h-64 h-px h-1/2 h-full h-fit h-auto h-screen h-svh h-lvh h-[50vh]

### Fill the window {#window}

`min-h-screen` makes a page at least as tall as the window, so the footer of a short page still sits at the bottom. Use it rather than `h-screen`: the page can grow when there's more to show.

On a phone, the window changes height as the address bar slides away. `h-screen` follows it. `h-svh` stays at the height with the bar showing, and `h-lvh` at the height without it.

### Limit the height {#min-and-max-height}

`max-h-*` with `overflow-y-auto` makes a list that grows to a point, then scrolls:

```preview mark="max-h-28 overflow-y-auto"
<ul class="max-h-28 max-w-xs overflow-y-auto rounded-xl bg-white p-2 text-sm text-gray-12 ring-1 ring-gray-3 dark:(bg-gray-10 text-gray-2 ring-gray-8)" tabindex="0">
  <li class="px-3 py-2">Phnom Penh</li>
  <li class="px-3 py-2">Siem Reap</li>
  <li class="px-3 py-2">Battambang</li>
  <li class="px-3 py-2">Kampot</li>
  <li class="px-3 py-2">Kep</li>
</ul>
```

::classes max-h-48 max-h-96 max-h-full max-h-screen min-h-0 min-h-full min-h-screen min-h-[calc(100vh-4rem)]

## Width and height together {#size}

`size-*` sets both, for icons, avatars and anything square:

```preview mark="size-6 size-10 size-16"
<div class="flex items-center gap-4">
  <div class="size-6 rounded-full bg-sky-8"></div>
  <div class="size-10 rounded-full bg-sky-8"></div>
  <div class="size-16 rounded-2xl bg-sky-8"></div>
</div>
```

::classes size-4 size-6 size-10 size-16 size-full size-1/2 size-fit size-[72px]

## Text that runs top to bottom {#inline-and-block-size}

`inline-*` and `block-*` are width and height that turn with the writing direction. If your text runs left to right or right to left, use `w-*` and `h-*`.

::classes inline-4 inline-full min-inline-0 max-inline-xs block-4 block-full min-block-0 max-block-96

## Bigger or smaller, with everything in it {#zoom}

`zoom-125` makes a box and all its text and pictures a quarter bigger, and moves its neighbors to make room. [`scale-125`](/transforms#scale) looks the same, but the neighbors stay, and it covers them.

::classes zoom-50 zoom-75 zoom-90 zoom-100 zoom-110 zoom-125 zoom-150

## On React Native {#react-native}

Numbers, fractions, `full` and the named sizes work the same. These don't:

| Instead of | Use |
| :-- | :-- |
| `h-screen`, `min-h-screen` | `flex-1` on the screen's outer `View` |
| `w-fit` | `self-start` |
| `max-w-prose` | A named size, like `max-w-xl` |

## Example: a sign-in card {#putting-it-together}

Full width on a phone, 384px at most on anything bigger, and always in the middle:

```preview mark="min-h-80 w-full max-w-sm size-12"
<div class="grid min-h-80 place-items-center rounded-xl bg-gray-2 p-4 dark:bg-gray-11">
  <form class="w-full max-w-sm rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-10">
    <div class="mx-auto size-12 rounded-full bg-indigo-7"></div>
    <p class="mt-4 text-center font-semibold text-gray-12 dark:text-white">Welcome back</p>
    <input class="mt-4 h-11 w-full rounded-lg bg-gray-2 px-3 text-gray-12 placeholder:text-gray-7 dark:(bg-gray-9 text-white placeholder:text-gray-4)" type="email" placeholder="Email" aria-label="Email" />
    <button class="mt-3 h-11 w-full rounded-lg bg-indigo-7 text-center font-semibold text-white" type="button">Sign in</button>
  </form>
</div>
```

On a real page, use `min-h-screen` in place of `min-h-80`.
