---
title: Accessibility
description: Screen-reader-only text, forced color adjust, and the variants that respond to how people set up their devices.
---

**Accessibility** means making a page that works for everyone. That includes people who can't see the screen and use a **screen reader** (software that reads the page aloud), people who use the keyboard instead of a mouse, and people who need more contrast or less motion. Most of it comes from writing good HTML: real `<button>`s, `<label>`s for fields, `alt` text on pictures. The classes on this page help with the rest.

```html
<button class="p-2">
  <svg>…</svg>
  <span class="sr-only">Close</span>
</button>
```

Read it as: a button that shows only an icon, but has a hidden label, so a screen reader says "Close, button" instead of nothing.

## Screen readers

`sr-only` hides an element from **sight** but keeps it for screen readers. Use it whenever something is clear to the eye but would be silent to the ear:

- an icon-only button, like the close button below;
- a "(opens in a new tab)" note after a link;
- a heading a form needs for structure, but the design doesn't show.

`not-sr-only` shows it again, usually at a breakpoint: `sr-only sm:not-sr-only` is a label that's hidden on a phone, where there's only room for the icon, and visible from `sm` up.

Don't use `hidden` or `invisible` for this: they hide the text from screen readers too.

`sr-only` is web only. On React Native it does nothing, so the text would show. Give the element an `accessibilityLabel` instead: `<Pressable accessibilityLabel="Close">`.

::classes sr-only not-sr-only

```preview
<button class="grid size-10 place-items-center rounded-lg bg-gray-1 text-gray-12 transition-colors hover:bg-gray-2 dark:(bg-gray-9 text-white hover:bg-gray-8)">
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><path d="M6 6l12 12M18 6 6 18"/></svg>
  <span class="sr-only">Close the dialog</span>
</button>
```

You see an ×. A screen reader says "Close the dialog".

## Forced color adjust

Windows has a high-contrast mode for people with low vision. When it's on, it replaces your colors with a few strong ones of its own. That's what they need for text and buttons, but it can wreck an element whose color **is** the information, like a color swatch in a shop. `forced-color-adjust-none` keeps your colors on that element.

::classes forced-color-adjust-auto forced-color-adjust-none

```preview
<div class="flex gap-2">
  <span class="size-8 rounded-full bg-sky-6 forced-color-adjust-none" title="Sky"></span>
  <span class="size-8 rounded-full bg-violet-6 forced-color-adjust-none" title="Violet"></span>
  <span class="size-8 rounded-full bg-pink-6 forced-color-adjust-none" title="Pink"></span>
</div>
```

## Focus you can see

Many people move through a page with the Tab key instead of a mouse. They need to see where they are, and the **focus ring** (a visible outline on the focused element) shows them. Never remove focus styles without putting your own in their place.

Use `focus-visible:` for the ring, not `focus:`. The browser applies it when focus came from the keyboard, not from a mouse click, so keyboard users always see where they are, and mouse users don't get a ring after every click.

```preview
<div class="flex flex-wrap gap-3">
  <button class="rounded-lg bg-sky-6 px-4 py-2 text-sm font-semibold text-white focus-visible:(outline-2 outline-offset-2 outline-sky-6)">Tab to me</button>
  <a href="#" class="rounded-md text-sm font-medium text-sky-7 underline-offset-4 hover:underline focus-visible:(outline-2 outline-offset-2 outline-sky-6) dark:text-sky-4">And to me</a>
</div>
```

Click in the page above, then press Tab: the ring shows on each in turn. Click one with the mouse, and no ring appears.

## Variants for people's settings

People can tell their phone or computer what they need, and a page can follow along. These variants go in front of any class:

| Variant | Applies when |
| :-- | :-- |
| `motion-reduce:` / `motion-safe:` | They asked for less motion / they didn't (see [Reduced motion](/transitions-animation#reduced-motion)) |
| `contrast-more:` / `contrast-less:` | They asked for more / less contrast |
| `dark:` | Dark mode is on (see [Dark mode](/dark-mode)) |
| `print:` | The page is being printed |
| `aria-*:` | An `aria-` attribute is set, e.g. `aria-expanded:rotate-180` (see [Attribute variants](/attribute-variants)) |

`contrast-more:` is worth adding to light gray text: `text-gray-7 contrast-more:text-gray-12` is soft for most people, and dark for people who asked for more contrast.

```preview
<div class="flex flex-wrap items-center gap-6">
  <span class="relative flex size-4"><span class="absolute inline-flex size-full rounded-full bg-emerald-5 opacity-75 motion-safe:animate-ping"></span><span class="relative size-4 rounded-full bg-emerald-6"></span></span>
  <p class="text-sm text-gray-7 contrast-more:text-gray-12 dark:(text-gray-4 contrast-more:text-white)">This text gets darker with more contrast.</p>
</div>
```

The dot only pings with `motion-safe:`, and the text gets darker with `contrast-more:`.

## A short checklist {#checklist}

Classes can only help if the HTML underneath is right. Before you ship a page, check that:

1. Every button is a `<button>` and every link an `<a href>`, so they work with the keyboard. A `<div>` with a click handler doesn't.
2. Every icon-only button has a label, with `sr-only` text or an `aria-label`.
3. Every field has a `<label>`.
4. You can reach everything with the Tab key, and you can always see where the focus is.
5. Text is dark enough on its background. Light grays on white (shades 1 to 5) are for backgrounds and borders, not for text.
6. Anything that moves for decoration is behind `motion-safe:`.

## Putting it together {#putting-it-together}

A search field that works for everyone:

```preview
<form class="flex max-w-sm gap-2">
  <label for="a11y-search" class="sr-only">Search the docs</label>
  <input id="a11y-search" placeholder="Search the docs" class="h-10 flex-1 rounded-lg border border-gray-5 bg-white px-3 text-sm text-gray-12 focus-visible:(border-indigo-6 outline-2 outline-offset-2 outline-indigo-6) dark:(border-gray-7 bg-gray-10 text-white)" />
  <button class="grid size-10 place-items-center rounded-lg bg-indigo-6 text-white focus-visible:(outline-2 outline-offset-2 outline-indigo-6)">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="size-5"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <span class="sr-only">Search</span>
  </button>
</form>
```

```html
<label for="search" class="sr-only">Search the docs</label>
<input id="search" class="… focus-visible:(outline-2 outline-offset-2 outline-indigo-6)" />
<button class="… focus-visible:(outline-2 outline-offset-2 outline-indigo-6)">
  <svg>…</svg>
  <span class="sr-only">Search</span>
</button>
```

- The field has a real `<label>`, hidden with `sr-only` because the placeholder already shows what it's for. A screen reader still announces it.
- The icon-only button has hidden text, so it's read as "Search, button".
- Both have a clear `focus-visible:` ring, so a keyboard user always knows which one they're on.
- The border is `gray-5`, dark enough to see where the field is.
