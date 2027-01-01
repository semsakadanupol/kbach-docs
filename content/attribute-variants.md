---
title: Data, ARIA and custom selectors
nav: Data, ARIA, selectors
description: Style an element by an attribute that your code sets, or by any CSS selector.
---

Press the button. It changes one attribute, and the classes do the rest:

```preview mark="aria-expanded:bg-indigo-8 group-aria-expanded:rotate-180"
<button type="button" aria-expanded="false" onclick="this.setAttribute('aria-expanded', this.getAttribute('aria-expanded') !== 'true')" class="group flex items-center gap-2 rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white aria-expanded:bg-indigo-8">
  Menu
  <kb-icon name="chevron-down" class="size-5 transition group-aria-expanded:rotate-180"></kb-icon>
</button>
```

`aria-expanded="true"` tells a screen reader that a menu is open. Your page needs it anyway, so let the look follow it. The arrow reads it from the button, with [`group-`](/group-peer-has#group).

## ARIA attributes {#aria}

These apply when the attribute is `"true"`:

`aria-busy:` `aria-checked:` `aria-disabled:` `aria-expanded:` `aria-hidden:` `aria-pressed:` `aria-readonly:` `aria-required:` `aria-selected:`

For another attribute, or another value, use brackets: `aria-[current=page]:font-bold`, `aria-[expanded=false]:hidden`.

## Your own data attributes {#data}

An attribute that starts with `data-` can have any name.

| Variant | When it applies |
| :-- | :-- |
| `data-open:` | The element has `data-open` |
| `data-[state=open]:` | Its `data-state` is `open` |
| `not-data-open:` | It doesn't have `data-open` |

Libraries like Radix UI set these for you.

## Any selector {#arbitrary}

When nothing else fits, write the CSS selector in brackets. `&` is the element, and `_` is a space:

```preview mark="[&_a]:(font-semibold text-sky-8 underline)"
<p class="max-w-sm text-gray-12 [&_a]:(font-semibold text-sky-8 underline) dark:(text-white [&_a]:text-sky-4)">
  Every <a href="#arbitrary">link</a> in this text gets its look <a href="#arbitrary">from the paragraph</a>.
</p>
```

| Variant | Which one |
| :-- | :-- |
| `[&_a]:` | Every link inside |
| `[&>li]:` | Every `<li>` that's a child |
| `[&:nth-child(3)]:` | The element, when it's the third child |
| `[.sidebar_&]:` | The element, when it's inside `.sidebar` |
| `[@media(min-resolution:2dppx)]:` | On a sharp screen. Any CSS query works |

## On React Native {#on-react-native}

`aria-` and `data-` work, from the element's own props. Selectors don't.
