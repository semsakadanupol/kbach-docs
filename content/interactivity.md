---
title: Interactivity
description: Cursor, pointer events, user select, resize, scroll behavior, scroll snap, touch action, form control colors and color scheme.
---

This page is about how the page **behaves** when people use it: the mouse cursor they see, what they can click or select, how form controls look, and how scrolling feels. These small details are often what makes an interface feel finished.

```html
<div class="cursor-pointer select-none">Drag me</div>
```

Read it as: show the pointing-hand cursor over this box, and don't let a drag select its text.

Most of these classes are web only, since a phone has no mouse cursor and React Native handles touch its own way.

## Cursor

The shape of the mouse pointer over an element, which hints at what a click will do:

| Class | Says |
| :-- | :-- |
| `cursor-pointer` | "you can click this" (a hand) |
| `cursor-not-allowed` | "this is switched off" |
| `cursor-grab` / `cursor-grabbing` | "you can drag this" / "you're dragging it" |
| `cursor-text` | "you can type or select text here" |
| `cursor-wait` | "please wait" |
| `cursor-help` | "there's an explanation here" |

Kbach's reset already gives every `<button>` the pointing hand. Add `cursor-pointer` to anything else you make clickable, like a card with a click handler.

::classes cursor-auto cursor-default cursor-pointer cursor-wait cursor-progress cursor-text cursor-move cursor-help cursor-not-allowed cursor-none cursor-grab cursor-grabbing cursor-zoom-in

```preview
<div class="flex flex-wrap gap-3 font-mono text-xs text-gray-12 dark:text-white">
  <div class="cursor-pointer rounded-lg bg-gray-1 px-4 py-3 dark:bg-gray-9">cursor-pointer</div>
  <div class="cursor-not-allowed rounded-lg bg-gray-1 px-4 py-3 opacity-50 dark:bg-gray-9">cursor-not-allowed</div>
  <div class="cursor-grab rounded-lg bg-gray-1 px-4 py-3 active:cursor-grabbing dark:bg-gray-9">cursor-grab</div>
  <div class="cursor-help rounded-lg bg-gray-1 px-4 py-3 dark:bg-gray-9">cursor-help</div>
  <div class="cursor-wait rounded-lg bg-gray-1 px-4 py-3 dark:bg-gray-9">cursor-wait</div>
</div>
```

Point at each box to see its cursor.

## Pointer events

`pointer-events-none` makes an element ignore the mouse and touches: clicks pass straight through it, to whatever is underneath. A common use is a search icon placed on top of a field. Without `pointer-events-none`, clicking the icon wouldn't put the cursor in the field:

::classes pointer-events-auto pointer-events-none

```preview
<label class="relative block max-w-xs">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-gray-6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
  <input placeholder="Search classes" class="h-10 w-full rounded-lg border border-gray-3 bg-white pr-3 pl-9 text-sm text-gray-12 outline-none focus:(border-sky-6 ring-2 ring-sky-6/20) dark:(border-gray-8 bg-gray-9 text-white)" />
</label>
```

Click the magnifying glass: the field still gets focus.

## User select

Whether people can select the text with the mouse:

- `select-none` stops it. Use it on buttons and things people drag, where selecting the label by accident is annoying.
- `select-all` selects all of it in one click. Use it for something people copy, like a code or an install command.

::classes select-none select-text select-all select-auto

```preview
<div class="flex flex-wrap gap-3 text-sm">
  <code class="rounded-lg bg-gray-1 px-3 py-2 font-mono text-gray-12 select-all dark:(bg-gray-9 text-white)">npm install @kbach/react</code>
  <button class="rounded-lg bg-sky-6 px-3 py-2 font-semibold text-white select-none">Not selectable</button>
</div>
```

Click the command once: all of it is selected, ready to copy.

## Resize

Whether people can drag the corner of a box to change its size. A `<textarea>` can by default; `resize-y` allows only taller and shorter, which suits most layouts, and `resize-none` turns it off. On other boxes, `resize` also needs an `overflow-*` class other than visible.

::classes resize resize-none resize-x resize-y

```preview
<textarea class="h-24 w-full max-w-sm resize-y rounded-lg border border-gray-3 bg-white p-3 text-sm text-gray-12 dark:(border-gray-8 bg-gray-9 text-white)">Drag the corner to make me taller.</textarea>
```

## Field sizing

A text field is normally a fixed size, and scrolls when you type more than fits. `field-sizing-content` makes it **grow** with what's typed instead, like a chat message box. Give it a `max-h-*` so it stops growing at some point.

::classes field-sizing-fixed field-sizing-content

```preview
<textarea rows="2" class="min-h-10 w-full max-w-sm rounded-lg border border-gray-3 bg-white p-3 text-sm text-gray-12 field-sizing-content dark:(border-gray-8 bg-gray-9 text-white)">Type more lines here: the box grows to fit.</textarea>
```

## Accent color and caret color

Checkboxes, radio buttons, sliders and progress bars are drawn by the browser, so you can't fully restyle them with classes. But you can give them your color: `accent-pink-6` turns a checkbox's tick box pink. `caret-*` colors the blinking text cursor in a field.

::classes accent-sky-6 accent-pink-6 accent-auto caret-sky-6 caret-pink-6

```preview
<div class="flex flex-wrap items-center gap-6 text-sm text-gray-12 dark:text-white">
  <label class="flex items-center gap-2"><input type="checkbox" checked class="size-4 accent-pink-6" /> accent-pink-6</label>
  <label class="flex items-center gap-2"><input type="radio" checked class="size-4 accent-sky-6" /> accent-sky-6</label>
  <input type="range" class="accent-violet-6" />
  <input value="caret-pink-6" class="h-9 rounded-lg border border-gray-3 px-3 caret-pink-6 dark:(border-gray-8 bg-gray-9)" />
</div>
```

## Appearance

Every browser draws form controls in its own style. `appearance-none` removes that built-in look, so the control is a blank box you style yourself. A `<select>` is the common case: remove the browser's arrow and draw your own.

::classes appearance-none appearance-auto

```preview
<div class="relative max-w-xs">
  <select class="h-10 w-full appearance-none rounded-lg border border-gray-3 bg-white pr-9 pl-3 text-sm text-gray-12 dark:(border-gray-8 bg-gray-9 text-white)">
    <option>React (Vite)</option>
    <option>React Native</option>
    <option>Plain HTML</option>
  </select>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-gray-6"><path d="m6 9 6 6 6-6"/></svg>
</div>
```

The arrow is an icon laid on top with `absolute` and `pointer-events-none`, so a click on it still opens the list.

## Color scheme

Tells the browser whether a part of the page is light or dark, so the parts **it** draws (scrollbars, date pickers, the default look of fields) match. `dark:scheme-dark` on `<html>` gives dark mode dark scrollbars.

::classes scheme-normal scheme-light scheme-dark scheme-light-dark scheme-only-dark

## Scroll behavior

A link to `#somewhere` on the same page jumps there instantly. `scroll-smooth` on `<html>` makes it glide there instead.

::classes scroll-auto scroll-smooth

## Scroll margin and padding

When a link takes you to a heading, the browser scrolls the heading to the very top of the window, where a sticky header then covers it. `scroll-mt-16` on the headings stops 64px short, so they land just below the header.

`scroll-p*-*` is the same idea for a scrolling box: it moves where its [snap points](#scroll-snap) settle.

::classes scroll-m-4 scroll-mt-16 scroll-mx-2 scroll-p-4 scroll-pt-16 scroll-px-6

## Scroll snap

Makes scrolling settle neatly on an item, instead of stopping wherever the swipe ends, like flicking through photos on a phone. It takes two classes:

1. `snap-x` (sideways) or `snap-y` (up and down) on the **scrolling box**, with `snap-mandatory` to always settle on an item;
2. `snap-start` or `snap-center` on **each item**, to say which part of it lines up.

::classes snap-x snap-y snap-both snap-none snap-mandatory snap-proximity snap-start snap-end snap-center snap-align-none snap-normal snap-always

```preview
<div data-drag-scroll class="flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto pb-3 select-none active:cursor-grabbing">
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-sky-6 font-semibold text-white">1</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-violet-6 font-semibold text-white">2</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-pink-6 font-semibold text-white">3</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-amber-6 font-semibold text-white">4</div>
</div>
```

Drag this row sideways with the mouse (or swipe it, on a phone) and let go: it always settles with one card in the middle.

### Drag it with a mouse {#drag-with-a-mouse}

On a phone, people swipe a snap row with a finger, and on a laptop they scroll it with two fingers on the trackpad. With a plain mouse, though, there's no easy way to scroll sideways, and dragging does nothing. That's the browser, not Kbach: grabbing and dragging takes a few lines of JavaScript.

The classes do the look:

- `cursor-grab` shows an open hand over the row, so people can tell they can grab it, and `active:cursor-grabbing` closes the hand while the mouse button is down;
- `select-none` stops a drag from selecting the cards' text instead.

The script does the dragging. Mark the row with `data-drag-scroll`, as in the example above, and add this once to your page:

```html
<script>
  // a mouse drags a row marked data-drag-scroll, the way a finger swipes it
  document.querySelectorAll('[data-drag-scroll]').forEach((row) => {
    let startX = null; // where the press started (null: no press)
    let startLeft = 0;
    let lastX = 0; // the latest move: how far, and when
    let lastMove = 0;
    let lastTime = 0;

    row.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return; // touch screens swipe already
      startX = lastX = e.clientX;
      startLeft = row.scrollLeft;
    });

    row.addEventListener('pointermove', (e) => {
      if (startX === null || !(e.buttons & 1)) return;
      const dx = e.clientX - startX;
      // a real drag, not a click: hold on to the mouse, and stop snapping while it moves
      if (Math.abs(dx) > 5 && !row.hasPointerCapture(e.pointerId)) {
        row.setPointerCapture(e.pointerId);
        row.style.scrollSnapType = 'none';
      }
      if (!row.hasPointerCapture(e.pointerId)) return;
      row.scrollLeft = startLeft - dx;
      lastMove = e.clientX - lastX;
      lastX = e.clientX;
      lastTime = performance.now();
    });

    const release = () => {
      if (startX === null) return;
      startX = null;
      if (row.style.scrollSnapType !== 'none') return; // a click, not a drag
      // where each card stops (for snap-center cards, as here): its middle in the row's middle
      const rowBox = row.getBoundingClientRect();
      const stops = [...row.children].map((card) => {
        const box = card.getBoundingClientRect();
        return row.scrollLeft + box.left - rowBox.left + box.width / 2 - row.clientWidth / 2;
      });
      // still moving when let go (a flick): the next card that way; otherwise the nearest
      const now = row.scrollLeft;
      const way = performance.now() - lastTime < 100 && Math.abs(lastMove) > 2 ? -Math.sign(lastMove) : 0;
      const ahead = stops.filter((s) => (way > 0 ? s > now + 1 : way < 0 ? s < now - 1 : false));
      const stop = (ahead.length ? ahead : stops).reduce((a, b) => (Math.abs(b - now) < Math.abs(a - now) ? b : a));
      // glide there, and turn snapping back on once it's there
      const snapAgain = () => {
        if (startX === null) row.style.scrollSnapType = '';
      };
      row.scrollTo({ left: stop, behavior: 'smooth' });
      row.addEventListener('scrollend', snapAgain, { once: true });
      setTimeout(snapAgain, 900); // (for a browser without scrollend)
    };
    row.addEventListener('pointerup', release);
    row.addEventListener('pointercancel', release);
  });
</script>
```

Read it as: when the mouse is pressed on the row and moves more than 5px, the row follows the mouse, with snapping turned off, since it would pull the row back on every step. When the button comes up, the row glides to a card: the next one if the mouse was still moving (a flick), otherwise the nearest. Then snapping comes back on. A short click doesn't count as a drag, so buttons and links inside the cards still work. With React, put the same code in a `useEffect`.

## Touch action

Which finger gestures the browser handles itself on a touch screen:

- `touch-none` hands every gesture to your own code, for a drawing canvas or a map you pan yourself;
- `touch-pan-x` and `touch-pan-y` let the browser scroll in one direction only;
- `touch-manipulation` turns off double-tap to zoom, so buttons respond to a tap at once.

::classes touch-auto touch-none touch-pan-x touch-pan-y touch-pan-left touch-pan-up touch-pinch-zoom touch-manipulation

## Will change

Tells the browser in advance that a property is about to animate, so it can get ready. Only reach for it when an animation stutters, and only on the element that animates. Used everywhere, it makes the page slower, not faster.

::classes will-change-auto will-change-scroll will-change-contents will-change-transform

## Putting it together {#putting-it-together}

A row of color choices you can click, with a native checkbox in your brand color:

```preview
<div class="space-y-3">
  <div class="flex gap-3">
    <button class="size-9 rounded-full bg-sky-6 ring-2 ring-sky-6 ring-offset-2 ring-offset-white dark:ring-offset-gray-10"><span class="sr-only">Sky</span></button>
    <button class="size-9 rounded-full bg-violet-6 hover:(ring-2 ring-violet-6/40 ring-offset-2 ring-offset-white) dark:hover:ring-offset-gray-10"><span class="sr-only">Violet</span></button>
    <button class="size-9 cursor-not-allowed rounded-full bg-gray-4 opacity-50" disabled><span class="sr-only">Gray (sold out)</span></button>
  </div>
  <label class="flex items-center gap-2 text-sm text-gray-12 select-none dark:text-white"><input type="checkbox" checked class="size-4 accent-indigo-6" /> Remember my choice</label>
</div>
```

```html
<button class="size-9 rounded-full bg-gray-4 opacity-50 cursor-not-allowed" disabled>…</button>
<label class="flex items-center gap-2 select-none">
  <input type="checkbox" class="accent-indigo-6" /> Remember my choice
</label>
```

- The buttons get the pointing hand from the reset. The sold-out one says it can't be chosen, with `cursor-not-allowed` and `opacity-50`.
- `select-none` on the label stops a quick double click on "Remember my choice" from selecting the words.
- `accent-indigo-6` colors the browser's own checkbox to match the design.
