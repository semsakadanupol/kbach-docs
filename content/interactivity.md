---
title: Mouse & touch
nav: Mouse & touch
description: The mouse pointer, what can be clicked, what can be selected, and what a finger does.
---

```preview mark="cursor-pointer select-none cursor-not-allowed cursor-grab"
<div class="flex flex-wrap gap-3 text-sm font-medium text-white">
  <div class="cursor-pointer rounded-lg bg-sky-8 px-4 py-3 select-none">Click me</div>
  <div class="cursor-grab rounded-lg bg-sky-8 px-4 py-3 select-none active:cursor-grabbing">Drag me</div>
  <div class="cursor-not-allowed rounded-lg bg-gray-7 px-4 py-3 select-none">Not now</div>
</div>
```

Point at each one: the pointer says what will happen. `select-none` stops a double click from selecting the words.

> [!NOTE]
> A phone app has no mouse pointer.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| A hand over something clickable | `cursor-pointer` |
| An icon on a field that doesn't block it | `pointer-events-none` |
| A command that's selected in one click | `select-all` |
| Buttons with no double-tap zoom | `touch-manipulation` |

## The pointer {#cursor}

A `<button>` has the hand already, from Kbach's reset. Add `cursor-pointer` to other things you make clickable.

::classes cursor-pointer cursor-auto cursor-default cursor-text cursor-not-allowed cursor-wait cursor-progress cursor-help cursor-move cursor-grab cursor-grabbing cursor-zoom-in cursor-zoom-out cursor-none cursor-copy cursor-alias cursor-no-drop cursor-crosshair cursor-cell cursor-context-menu cursor-vertical-text cursor-all-scroll cursor-col-resize cursor-row-resize cursor-ew-resize cursor-ns-resize cursor-nesw-resize cursor-nwse-resize

## Let clicks through {#pointer-events}

The icon lies on top of the field. Click it, and the field still gets the focus:

```preview mark="pointer-events-none"
<label class="relative block max-w-xs text-gray-12 dark:text-white">
  <kb-icon name="search" class="pointer-events-none absolute top-3 left-3 size-5 text-gray-7"></kb-icon>
  <input aria-label="Search" placeholder="Search" class="h-11 w-full rounded-lg border border-gray-4 bg-white pr-3 pl-10 dark:(border-gray-7 bg-gray-10)" />
</label>
```

::classes pointer-events-none pointer-events-auto

## Selecting text {#user-select}

`select-all` is for something people copy. Click this once:

```preview mark="select-all"
<code class="rounded-lg bg-gray-2 px-3 py-2 font-mono text-sm text-gray-12 select-all dark:(bg-gray-9 text-white)">KAMPOT-2041</code>
```

::classes select-none select-text select-all select-auto

## Fingers {#touch-action}

- `touch-manipulation` turns off double-tap zoom, so a button answers at once.
- `touch-none` leaves every gesture to your own code, for a drawing canvas or a map.
- `touch-pan-y` lets the browser scroll up and down only.

::classes touch-auto touch-none touch-pan-x touch-pan-y touch-pan-left touch-pan-up touch-pinch-zoom touch-manipulation

> [!TIP] Big enough for a finger
> Make a target at least 44px: `size-11`. For a mouse it can be smaller: `size-9 pointer-coarse:size-11`.

## An animation that stutters {#will-change}

`will-change-transform` tells the browser to get ready. Use it only on that element. Everywhere, it makes a page slower.

::classes will-change-auto will-change-scroll will-change-contents will-change-transform
