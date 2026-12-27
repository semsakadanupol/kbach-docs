---
title: Accessibility
description: Make a page work with a keyboard, a screen reader, and the settings people choose on their device.
---

```preview mark="sr-only focus-visible:(outline-2 outline-offset-2 outline-sky-7)"
<button class="grid size-11 place-items-center rounded-lg bg-sky-8 text-white focus-visible:(outline-2 outline-offset-2 outline-sky-7)" type="button">
  <kb-icon name="close" class="size-5"></kb-icon>
  <span class="sr-only">Close</span>
</button>
```

You see an ×. A **screen reader**, which reads the page aloud, says "Close, button", because `sr-only` hides text from sight only. And when the Tab key reaches the button, a line shows where you are.

## Before you ship {#checklist}

1. **Buttons are `<button>`, links are `<a href>`.** A `<div>` that's clickable doesn't work with a keyboard.
2. **Every icon button has a name:** `sr-only` text, or an `aria-label`.
3. **Every field has a `<label>`.**
4. **You can go through the page with Tab,** and always see where you are.
5. **Text is dark enough.** On white, shade 8 is always dark enough. In dark mode, use 4 or lighter.
6. **What moves for decoration has [`motion-safe:`](/transitions-animation#reduced-motion).**

## Hidden from sight only {#screen-readers}

Don't use `hidden` or `invisible` for this: they hide text from screen readers too. `sr-only sm:not-sr-only` is a label that shows when there's room for it.

::classes sr-only not-sr-only

> [!NOTE]
> On React Native, `sr-only` does nothing. Use `accessibilityLabel="Close"`.

## See where the keyboard is {#focus-you-can-see}

Use `focus-visible:`, not `focus:`. It shows for people who use the keyboard, and not after every click of a mouse:

```preview mark="focus-visible:(outline-2 outline-offset-2 outline-sky-7)"
<div class="flex flex-wrap gap-4 text-sm font-semibold">
  <button class="rounded-lg bg-sky-8 px-4 py-2 text-white focus-visible:(outline-2 outline-offset-2 outline-sky-7)" type="button">Click me</button>
  <button class="rounded-lg bg-sky-8 px-4 py-2 text-white focus-visible:(outline-2 outline-offset-2 outline-sky-7)" type="button">then press Tab</button>
</div>
```

## Follow people's settings {#settings}

| Variant | When it applies |
| :-- | :-- |
| `motion-safe:` `motion-reduce:` | They didn't ask, or did ask, for less motion |
| `contrast-more:` `contrast-less:` | They asked for more, or less, contrast |
| `dark:` | [Dark mode](/dark-mode) is on |
| `forced-colors:` | Windows' high contrast mode is on |

`text-gray-7 contrast-more:text-gray-12` is soft for most people, and dark for those who need it.

## Keep a color that means something {#forced-color-adjust}

Windows' high contrast mode replaces your colors. That helps with text, but a color swatch in a shop has to stay as it is: give it `forced-color-adjust-none`.

::classes forced-color-adjust-none forced-color-adjust-auto
