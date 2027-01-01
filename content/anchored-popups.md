---
title: Anchored popups
description: Keep a menu or a tooltip beside its button, with classes alone. It turns to the other side at the edge of the screen.
---

```preview mark="anchor/docs-menu anchored/docs-menu anchor-bottom-start mt-2"
<div class="flex justify-center py-4">
  <button popovertarget="docs-menu" class="anchor/docs-menu rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9">Options</button>
  <div id="docs-menu" popover class="anchored/docs-menu anchor-bottom-start mt-2 w-44 rounded-xl border border-gray-3 bg-white p-1 text-sm text-gray-12 shadow-lg dark:(border-gray-8 bg-gray-10 text-white)">
    <button class="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-1 active:bg-gray-2 dark:(hover:bg-gray-9 active:bg-gray-8)">Rename</button>
    <button class="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-1 active:bg-gray-2 dark:(hover:bg-gray-9 active:bg-gray-8)">Duplicate</button>
  </div>
</div>
```

1. `anchor/docs-menu` names the button.
2. `anchored/docs-menu` ties the menu to that name.
3. `anchor-bottom-start` puts it below, with the left edges in line. `mt-2` is the gap.

There's no JavaScript: the browser's own `popover` opens the menu, and closes it on Esc or a click outside.

Whole menus and dialogs to copy are on [Menus and dialogs](/menus-and-dialogs).

> [!NOTE]
> These are web only, and [new in browsers](/browser-support). An older browser shows the popup where it is in your HTML, so put it right after its button.

## Which side {#side}

```preview mark="anchor-top anchor-right anchor-left anchor-bottom-start anchor-bottom-right"
<div class="grid h-64 place-items-center text-xs font-semibold text-white">
  <div>
    <div class="anchor/docs-side rounded-lg bg-gray-8 px-10 py-7">anchor</div>
    <span class="anchored/docs-side anchor-top anchor-flip-none mb-2 rounded-md bg-sky-8 px-2 py-1">top</span>
    <span class="anchored/docs-side anchor-right anchor-flip-none ml-2 rounded-md bg-sky-8 px-2 py-1">right</span>
    <span class="anchored/docs-side anchor-left anchor-flip-none mr-2 rounded-md bg-sky-8 px-2 py-1">left</span>
    <span class="anchored/docs-side anchor-bottom-start anchor-flip-none mt-2 rounded-md bg-sky-8 px-2 py-1">bottom-start</span>
    <span class="anchored/docs-side anchor-bottom-right anchor-flip-none rounded-md bg-sky-8 px-2 py-1">bottom-right</span>
  </div>
</div>
```

| Class | Where it goes |
| :-- | :-- |
| `anchor-bottom` | Below, in the middle. Also `top`, `left` and `right` |
| `anchor-bottom-start` | Below, with the start edges in line. `-end` lines up the other edges |
| `anchor-bottom-right` | Off the corner, touching neither side |
| `anchor-center` | Over the anchor, in its middle |

The gap is a margin on the side that faces the anchor: `mt-2` for a popup below, `mb-2` for one above.

::classes anchor-top anchor-top-start anchor-top-end anchor-bottom anchor-bottom-start anchor-bottom-end anchor-left anchor-left-start anchor-left-end anchor-right anchor-right-start anchor-right-end anchor-center anchor-top-left anchor-top-right anchor-bottom-left anchor-bottom-right

## At the edge of the screen {#edges}

A menu near the bottom of the screen opens upward by itself. To change that:

| Class | What it does |
| :-- | :-- |
| `anchor-flip-y`, `anchor-flip-x` | Turns only up and down, or only left and right |
| `anchor-flip-none` | Stays on its side, even when it's cut off |
| `anchor-hide` | Hides the popup when its anchor has scrolled away |

The side is picked when the popup is shown. So hide a closed one with `popover` or `hidden`, not with `opacity-0`.

::classes anchor-flip anchor-flip-x anchor-flip-y anchor-flip-none anchor-hide anchor-hide-none

## As wide as the button {#size}

`w-anchor` is what a select box needs. `min-w-anchor` is at least that wide, and can grow.

::classes w-anchor min-w-anchor max-w-anchor h-anchor min-h-anchor max-h-anchor

## Names {#names}

Any word works after the slash. Use a different one for each pair on the page, or none if there's only one pair: `anchor` and `anchored`.

::classes anchor anchored anchor/menu anchored/menu

### One for each row of a list {#lists}

A class name built while the page runs [gets no CSS](/dynamic-classes) in Vite and Next.js. Set the name with a style there:

```tsx
<button style={{ anchorName: '--row-' + id }}>…</button>
<div popover="auto" className="anchored anchor-bottom" style={{ positionAnchor: '--row-' + id }}>…</div>
```

## Example: a tooltip {#putting-it-together}

It shows when the button is hovered, and when the keyboard reaches it:

```preview mark="group anchor/docs-tip anchored/docs-tip anchor-top mb-2 hidden group-hover:block group-focus-within:block"
<div class="flex justify-center py-8">
  <div class="group">
    <button aria-describedby="docs-tip" class="anchor/docs-tip rounded-lg bg-gray-8 px-4 py-2 text-sm font-medium text-white">Delete</button>
    <span id="docs-tip" role="tooltip" class="anchored/docs-tip anchor-top pointer-events-none mb-2 hidden rounded-md bg-gray-12 px-2 py-1 text-xs font-medium whitespace-nowrap text-white group-hover:block group-focus-within:block dark:(bg-white text-gray-12)">Move to the bin</span>
  </div>
</div>
```

## It's in the wrong place {#common-mistakes}

- **The names differ.** `anchor/menu` needs `anchored/menu`, letter for letter.
- **Two buttons have the same name.** The popup goes to the last one.
- **The popup has `absolute`, `top-2` or `left-0`.** Take them off: `anchored` places it, and a margin makes the gap.
- **The popup comes before its button in the HTML.** Put the button first, unless the popup uses `popover`.
