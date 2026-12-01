---
title: Data, ARIA and custom selectors
nav: Data, ARIA, selectors
description: Style an element by its data- and aria- attributes, or by any CSS selector you write in brackets, with data-, aria- and arbitrary variants.
---

Your app often knows things the browser's states don't: a menu is open, a tab is selected, a row is loading. A clean way to show that is an **attribute** on the element, `data-state="open"` or `aria-expanded="true"`, and a variant that styles the element when the attribute is there. JavaScript changes one attribute, and the classes do the rest.

## data- attributes {#data}

A `data-` attribute is your own attribute: any name after `data-`. Style it two ways:

```html
<div data-open class="data-open:rotate-180">…</div>                    <!-- the attribute is there -->
<div data-state="open" class="data-[state=open]:rotate-180">…</div>    <!-- it has this value -->
```

`data-open:` applies when the element has a `data-open` attribute at all, whatever its value. `data-[state=open]:` applies when `data-state` is exactly `open`.

Click the button to flip its `data-state`, and watch the arrow turn:

```preview
<button data-state="closed" onclick="this.dataset.state = this.dataset.state === 'open' ? 'closed' : 'open'" class="group flex items-center gap-2 rounded-lg border border-gray-3 px-4 py-2 font-semibold data-[state=open]:(border-indigo-6 bg-indigo-1) dark:(border-gray-8 data-[state=open]:bg-indigo-11)">
  Menu <span class="inline-block transition-transform group-data-[state=open]:rotate-180">▾</span>
</button>
```

The button styles itself with `data-[state=open]:`. The arrow inside it has no `data-state` of its own, so it reads the button's: the button is a `group`, and the arrow has `group-data-[state=open]:rotate-180` (see [Group, peer and has](/group-peer-has#group)).

## aria- attributes {#aria}

`aria-` attributes describe an element for screen readers: `aria-expanded="true"` says a menu is open, `aria-selected="true"` that a tab is chosen. Since your page sets them anyway, styling from them keeps the look and the accessibility in step.

```html
<button aria-expanded="true" class="aria-expanded:bg-gray-2">…</button>
<th aria-sort="ascending" class="aria-[sort=ascending]:font-bold">…</th>
```

These are built in, and match the attribute set to `"true"`:

| Variant | Matches |
| :-- | :-- |
| `aria-checked:` | `aria-checked="true"` |
| `aria-disabled:` | `aria-disabled="true"` |
| `aria-expanded:` | `aria-expanded="true"` |
| `aria-hidden:` | `aria-hidden="true"` |
| `aria-pressed:` | `aria-pressed="true"` |
| `aria-readonly:` | `aria-readonly="true"` |
| `aria-required:` | `aria-required="true"` |
| `aria-selected:` | `aria-selected="true"` |
| `aria-busy:` | `aria-busy="true"` |

For any other attribute, or another value, write it in brackets: `aria-[sort=ascending]:`, `aria-[current=page]:`.

```preview
<div role="tablist" class="flex gap-1 rounded-lg bg-gray-2 p-1 dark:bg-gray-10">
  <button role="tab" aria-selected="true" class="rounded-md px-3 py-1.5 text-sm text-gray-8 aria-selected:(bg-white font-semibold text-gray-12 shadow-sm) dark:(text-gray-4 aria-selected:(bg-gray-12 text-white))">Selected</button>
  <button role="tab" aria-selected="false" class="rounded-md px-3 py-1.5 text-sm text-gray-8 aria-selected:(bg-white font-semibold text-gray-12 shadow-sm) dark:(text-gray-4 aria-selected:(bg-gray-12 text-white))">Not selected</button>
</div>
```

`not-` matches the opposite: `not-data-open:hidden`, `not-aria-selected:opacity-60`.

## Any selector: arbitrary variants {#arbitrary}

When no variant fits, write a CSS selector in square brackets, with `&` standing for the element itself and underscores for spaces:

| Variant | Means |
| :-- | :-- |
| `[&>li]:mt-2` | every `li` that's a direct child |
| `[&_a]:underline` | every link anywhere inside |
| `[&:nth-child(3)]:font-bold` | the element when it's the 3rd child |
| `[.dark_&]:text-white` | the element when an ancestor has the class `dark` |
| `[&[open]]:bg-gray-1` | the element when it has the `open` attribute |

```preview
<ul class="max-w-xs [&>li]:py-1 [&_a]:(font-semibold text-indigo-6 underline) dark:[&_a]:text-indigo-4">
  <li>Every <a href="#">link</a> in this list</li>
  <li>is styled from the <a href="#">list</a> itself</li>
</ul>
```

A media, feature or container query works the same way, written out after its `@`: `[@media(min-resolution:2dppx)]:`, `[@supports(selector(:has(a)))]:`, `[@container(min-width:300px)]:`.

## On React Native {#on-react-native}

`data-` and `aria-` variants work on a phone: they look at the element's **own** props, so `<View data-state="open" className="data-[state=open]:bg-blue-1">` works, and so does `aria-selected`. Arbitrary variants (`[&…]:`) do nothing there, with no error. Everything works on Expo Web.

## Try it {#try-it}

In the [Playground](/playground), write a button with `data-state="closed"` and `data-[state=open]:bg-amber-2`, and a script that switches the attribute on click: `button.dataset.state = button.dataset.state === 'open' ? 'closed' : 'open'`.

## Common mistakes {#common-mistakes}

- **`aria-expanded:` with `aria-expanded="false"`.** The built-in ones match only `"true"`. For `"false"`, write `aria-[expanded=false]:`.
- **Spaces in brackets.** Write underscores: `[&_a]:underline`, not `[& a]:underline`.
- **A class for every state instead of one attribute.** Adding and removing `is-open`, `is-active`, `is-loading` classes from JavaScript works, but one `data-state` and a few variants is easier to keep right.

## Recap {#recap}

- `data-open:` matches an attribute that's there; `data-[state=open]:` a value.
- `aria-expanded:`, `aria-selected:` and the other built-ins match `"true"`; other values go in brackets.
- `[&…]:` takes any selector, with `&` for the element and `_` for spaces.
- `data-` and `aria-` work on React Native, from the element's own props.
