---
title: Anchored popups
description: Hold a menu, tooltip or popover beside its button with classes alone. It follows the button and flips to the other side at the edge of the screen, with no JavaScript.
---

A menu opens under its button. A tooltip sits above an icon. Keeping the two together used to need a JavaScript library that measures both and moves one. Now the browser can do it: you name the button as an **anchor**, attach the popup to it, and say which side you want.

```html
<button class="anchor/menu">Options</button>
<div class="anchored/menu anchor-bottom">…</div>
```

Read it as: this button is an anchor called "menu". This box is attached to "menu", and sits below it.

Anchored popups are web only.

## Try one {#example}

The `popover` attribute makes the browser open and close the popup, so this menu has no JavaScript at all:

```preview
<div class="flex justify-center py-4">
  <button popovertarget="docs-menu" class="anchor/docs-menu rounded-lg bg-indigo-6 px-4 py-2 font-semibold text-white hover:bg-indigo-7 active:bg-indigo-8">Options</button>
  <div id="docs-menu" popover class="anchored/docs-menu anchor-bottom-start mt-2 w-44 rounded-xl border border-gray-3 bg-white p-1 text-sm text-gray-12 shadow-lg dark:(border-gray-8 bg-gray-10 text-white)">
    <button class="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-1 active:bg-gray-2 dark:(hover:bg-gray-9 active:bg-gray-8)">Rename</button>
    <button class="block w-full rounded-lg px-3 py-2 text-left hover:bg-gray-1 active:bg-gray-2 dark:(hover:bg-gray-9 active:bg-gray-8)">Duplicate</button>
    <button class="block w-full rounded-lg px-3 py-2 text-left text-rose-7 hover:bg-gray-1 active:bg-gray-2 dark:(text-rose-4 hover:bg-gray-9 active:bg-gray-8)">Delete</button>
  </div>
</div>
```

```html
<button popovertarget="menu" class="anchor/menu">Options</button>

<div id="menu" popover class="anchored/menu anchor-bottom-start mt-2">
  <button>Rename</button>
  <button>Duplicate</button>
</div>
```

`mt-2` is the 8px between them. A click outside or the Esc key closes it, which `popover` does for you.

## Which side? {#side}

| Class | Where the popup goes |
| :-- | :-- |
| `anchor-top` `anchor-bottom` `anchor-left` `anchor-right` | On that side, centered |
| `anchor-bottom-start` | Below, and their left edges line up (`-start` follows the text direction) |
| `anchor-bottom-end` | Below, and their right edges line up |
| `anchor-left-start` `anchor-right-end` … | Beside it, and their tops, or their bottoms, line up |
| `anchor-top-left` `anchor-bottom-right` … | Off a corner, touching neither side |
| `anchor-center` | On top of the anchor, in its middle |

::classes anchor-top anchor-top-start anchor-top-end anchor-bottom anchor-bottom-start anchor-bottom-end anchor-left anchor-left-start anchor-left-end anchor-right anchor-right-start anchor-right-end anchor-center anchor-top-left anchor-top-right anchor-bottom-left anchor-bottom-right

```preview
<div class="grid h-64 place-items-center text-xs font-semibold text-white">
  <div>
    <div class="anchor/docs-side rounded-lg bg-gray-9 px-10 py-7 dark:bg-gray-7">anchor</div>
    <span class="anchored/docs-side anchor-top anchor-flip-none mb-2 rounded-md bg-sky-6 px-2 py-1">top</span>
    <span class="anchored/docs-side anchor-right anchor-flip-none ml-2 rounded-md bg-violet-6 px-2 py-1">right</span>
    <span class="anchored/docs-side anchor-left anchor-flip-none mr-2 rounded-md bg-pink-6 px-2 py-1">left</span>
    <span class="anchored/docs-side anchor-bottom-start anchor-flip-none mt-2 rounded-md bg-amber-7 px-2 py-1">bottom-start</span>
    <span class="anchored/docs-side anchor-bottom-right anchor-flip-none rounded-md bg-emerald-7 px-2 py-1">bottom-right</span>
  </div>
</div>
```

The space between them is a margin on the popup, on the side that faces the anchor: `mt-2` for a popup below, `mb-2` for one above.

## At the edge of the screen {#edges}

`anchored` flips the popup to the other side by itself when it doesn't fit: a menu near the bottom of the screen opens upward. The browser picks the side when the popup is shown, so hide a closed popup with `popover` or `hidden`, not with `opacity-0`. To change the flipping:

| Class | What it does |
| :-- | :-- |
| `anchor-flip` | Flips either way (what `anchored` does already) |
| `anchor-flip-y` `anchor-flip-x` | Only up and down, or only left and right |
| `anchor-flip-none` | Stays on its side, even if it's cut off |
| `anchor-hide` | Hides the popup when its anchor has scrolled out of sight |

::classes anchor-flip anchor-flip-x anchor-flip-y anchor-flip-none anchor-hide anchor-hide-none

## As wide as the button {#size}

`min-w-anchor` makes the popup at least as wide as its anchor, and `w-anchor` exactly as wide, which is what a select box needs. There's a height version of each.

::classes w-anchor min-w-anchor max-w-anchor h-anchor min-h-anchor max-h-anchor

## Names {#names}

The name after the slash ties the two together, and any word works: `anchor/user-menu` and `anchored/user-menu`. Use a different one for each pair on the page.

With one pair, leave the name out: `anchor` and `anchored`. In a list, where every row has a menu, give each row its own name, like the row's id. In React with Vite or Next.js, a name built while the page runs gets no CSS, so set it with a style there: `style={{ anchorName: '--row-7' }}` on the button, and `style={{ positionAnchor: '--row-7' }}` on a popup with a plain `anchored`.

::classes anchor anchored anchor/menu anchored/menu

## Which browsers? {#browsers}

The current Chrome, Edge, Safari and Firefox can all do this. An older browser ignores the classes about the side and shows the popup where it is in your page, so put it right after its button. It's then close to the right place when it opens.

## Putting it together {#putting-it-together}

A tooltip above an icon button. It shows on hover and when the button has the keyboard's focus:

```preview
<div class="flex justify-center py-8">
  <div class="group">
    <button aria-describedby="docs-tip" class="anchor/docs-tip rounded-full bg-gray-2 p-3 text-gray-12 hover:bg-gray-3 active:bg-gray-4 dark:(bg-gray-9 text-white hover:bg-gray-8 active:bg-gray-7)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg><span class="sr-only">Delete</span></button>
    <span id="docs-tip" role="tooltip" class="pointer-events-none anchored/docs-tip anchor-top mb-2 hidden rounded-md bg-gray-12 px-2 py-1 text-xs font-medium whitespace-nowrap text-white group-focus-within:block group-hover:block motion-safe:animate-fade-in animate-duration-150 dark:(bg-white text-gray-12)">Move to the bin</span>
  </div>
</div>
```

```html
<div class="group">
  <button aria-describedby="tip" class="anchor/tip">…</button>
  <span id="tip" role="tooltip"
    class="anchored/tip anchor-top mb-2 pointer-events-none hidden group-hover:block group-focus-within:block motion-safe:animate-fade-in animate-duration-150">
    Move to the bin
  </span>
</div>
```

`hidden` takes the tooltip away until the group is hovered or focused, and the [ready-made animation](/ready-made-animations) plays each time it comes back. A menu can open with one too.

## Common mistakes {#common-mistakes}

- **Two different names.** `anchor/menu` needs `anchored/menu`, letter for letter.
- **The same name twice.** Two buttons called `menu`: the popup goes to the last one.
- **`absolute` on the popup.** `anchored` makes it `fixed`, so it has the whole screen to sit in. An `absolute` one only has its `relative` parent, and may land on top of the button.
- **`top-2` or `left-0` on the popup.** They move it inside the side it was given, not where you'd expect. Use a margin for the gap.
- **The popup before its button in the HTML.** The anchor has to come first, unless the popup uses `popover`.

## Recap {#recap}

- `anchor/name` on the button, `anchored/name` on the popup, and `anchor-bottom` for the side.
- A margin on the popup is the gap. It flips by itself at the edge.
- `popover` and `popovertarget` open and close it with no JavaScript.
