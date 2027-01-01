---
title: Scrolling
description: Cards that settle into place, links that glide, and headings that don't hide under the header.
---

```preview mark="snap-x snap-mandatory snap-center overflow-x-auto"
<div data-drag-scroll class="flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto pb-3 text-lg font-semibold text-white select-none active:cursor-grabbing">
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-sky-8">1</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-indigo-7">2</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-sky-8">3</div>
  <div class="grid h-32 w-4/5 shrink-0 snap-center place-items-center rounded-xl bg-indigo-7">4</div>
</div>
```

Swipe the row, or drag it with a mouse. It always stops with a card in the middle.

> [!NOTE]
> This page is web only. In a phone app, use the props of a `ScrollView`, like `pagingEnabled`.

## Find the class you need {#i-want-to}

| I want… | Use |
| :-- | :-- |
| Scrolling that stops on a card | `snap-x snap-mandatory` on the row, `snap-center` on each card |
| Links on the page to glide | `scroll-smooth` on `<html>` |
| Headings that land below the header | `scroll-mt-20` on the headings |
| A box that scrolls at all | [`overflow-y-auto`](/overflow) |
| A thin scroll bar, or none | `scrollbar-thin`, `scrollbar-none` |

## Stop on a card {#scroll-snap}

1. On the box that scrolls: `snap-x` or `snap-y`, and `snap-mandatory` to always stop on a card. `snap-proximity` stops only when one is near.
2. On each card: `snap-start` or `snap-center`, the part that lines up.

::classes snap-x snap-y snap-both snap-none snap-mandatory snap-proximity snap-start snap-end snap-center snap-align-none snap-normal snap-always

## Glide to a section {#scroll-behavior}

A link to `#prices` jumps there. `scroll-smooth` on `<html>` makes it glide.

::classes scroll-smooth scroll-auto

## Below a header that stays {#scroll-margin-and-padding}

The browser scrolls a heading to the very top, under your `sticky` header. `scroll-mt-20` on the heading stops 80px earlier. `scroll-p-*` does the same for the cards in a scrolling box.

::classes scroll-m-4 scroll-mt-16 scroll-mx-2 scroll-p-4 scroll-pt-16 scroll-px-6

::classes scroll-mb-4 scroll-ml-4 scroll-ms-4 scroll-mbs-px scroll-pb-4 scroll-pl-px scroll-ps-1 scroll-mt-safe

## The scroll bar {#scrollbar}

```preview mark="scrollbar-thin scrollbar-thumb-sky-6 scrollbar-track-gray-3"
<div class="h-32 max-w-sm overflow-y-auto rounded-xl bg-gray-1 p-4 text-gray-12 scrollbar-thin scrollbar-thumb-sky-6 scrollbar-track-gray-3 dark:(bg-gray-9 text-white scrollbar-track-gray-8)" tabindex="0">
  <p>Rice</p><p>Mango</p><p>Pepper</p><p>Coffee</p><p>Tea</p><p>Lime</p><p>Salt</p><p>Sugar</p>
</div>
```

- `scrollbar-thumb-*` colors the part you drag, and `scrollbar-track-*` what it runs in. Write both.
- `scrollbar-none` hides the bar, and the box still scrolls. Then people may not see that there's more, so show a part of the next thing.
- `scrollbar-gutter-stable` keeps room for the bar before it's there. So the page doesn't jump when it comes.

On a phone, and on many Macs, the bar shows only while you scroll.

::classes scrollbar-auto scrollbar-thin scrollbar-none scrollbar-thumb-sky-6 scrollbar-track-gray-3 scrollbar-gutter-auto scrollbar-gutter-stable scrollbar-gutter-both

## Drag it with a mouse {#drag-with-a-mouse}

A finger can swipe a row, and a trackpad can too. A mouse can't, and no class changes that: it takes a script. The classes do the look, `cursor-grab active:cursor-grabbing select-none`.

Mark the row with `data-drag-scroll` and add this once to your page. In React, put it in a `useEffect`.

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

A press that moves less than 5px is still a click, so links in the cards work. Let go while moving, and the row goes on to the next card.
