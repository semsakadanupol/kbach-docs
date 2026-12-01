---
title: Hover, focus and states
nav: Hover, focus, states
description: Style an element while it's hovered, focused, pressed, checked, disabled or invalid, with hover:, focus:, active: and the other state variants.
---

A button that does nothing when you point at it feels broken. Good interfaces answer: the button darkens under the mouse, shows a ring when you reach it with the keyboard, and sinks a little when you press it. Each of those moments is a **state**, and in Kbach you style a state by putting its name and a colon in front of a class.

## Your first state: hover {#hover}

```html
<button class="bg-blue-6 hover:bg-blue-7">Save</button>
```

Read it as: the background is `blue-6`, and **while the mouse is over it**, `blue-7`. Point at this one:

```preview
<button class="rounded-lg bg-blue-6 px-5 py-2.5 font-semibold text-white transition-colors hover:bg-blue-8">Point at me</button>
```

The `transition-colors` makes the change smooth instead of instant. Every class works after `hover:`: `hover:underline`, `hover:shadow-lg`, `hover:scale-105`.

`hover:` only applies on a device that can hover, like a computer with a mouse. On a phone a tap would otherwise leave the hover style stuck, so there it does nothing; use `active:` for the moment a finger presses.

## Pressing and keyboard focus {#interaction}

Three more states make a button feel alive:

| Variant | When it applies |
| :-- | :-- |
| `active:` | While the element is being pressed (mouse button down, or a finger on it) |
| `focus:` | While the element has focus: clicked, tapped or reached with the Tab key |
| `focus-visible:` | Focus that should be shown: from the keyboard, not from a mouse click |
| `focus-within:` | While the element **or anything inside it** has focus |
| `visited:` | A link the browser has visited |

Click this, then press Tab to reach it with the keyboard:

```preview
<button class="rounded-lg bg-indigo-6 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-7 active:(scale-95 bg-indigo-8) focus-visible:(outline-2 outline-offset-2 outline-indigo-6)">Hover, press and Tab to me</button>
```

Use `focus-visible:` for focus rings: people using a mouse don't see a ring after every click, and people using the keyboard always see where they are. `focus-within:` is for a box around a field:

```preview
<label class="flex max-w-sm items-center gap-2 rounded-lg border border-gray-3 px-3 py-2 focus-within:(border-indigo-6 ring-2 ring-indigo-2) dark:border-gray-8">
  <span class="text-gray-7">🔍</span>
  <input class="w-full bg-transparent outline-none" placeholder="Click in here: the whole box lights up" />
</label>
```

## Form states {#form-states}

Forms have states of their own, so you can show at a glance what's filled in, what's wrong, and what can't be used:

| Variant | When it applies |
| :-- | :-- |
| `disabled:` | A `disabled` field or button |
| `enabled:` | Not disabled |
| `checked:` | A checked checkbox or radio |
| `indeterminate:` | A checkbox set to "partly checked" from JavaScript |
| `default:` | The option that's the default (a checked-by-default checkbox, a form's submit button) |
| `required:` | A `required` field |
| `optional:` | A field that isn't required |
| `read-only:` | A `readonly` field |
| `valid:` `invalid:` | The value passes or fails the field's rules (`type="email"`, `required`, `pattern`…) |
| `user-valid:` `user-invalid:` | The same, but only after the person has changed the field, so an empty form doesn't start out red |
| `in-range:` `out-of-range:` | A number inside or outside its `min` and `max` |
| `placeholder-shown:` | The field is empty and showing its placeholder |
| `autofill:` | The browser filled the field in |

Type something that isn't an email into this field, then click away:

```preview
<input type="email" placeholder="you@example.com" class="w-full max-w-sm rounded-lg border-2 border-gray-3 px-3 py-2 outline-none user-valid:border-emerald-5 user-invalid:border-red-5 focus:border-indigo-6 dark:border-gray-8" />
```

```preview
<button disabled class="rounded-lg bg-blue-6 px-5 py-2.5 font-semibold text-white disabled:(cursor-not-allowed bg-gray-4 text-gray-7)">Disabled: disabled:bg-gray-4</button>
```

## Element states {#element-states}

| Variant | When it applies |
| :-- | :-- |
| `open:` | An open `<details>`, `<dialog>` or popover |
| `target:` | The element whose `id` is in the address's `#` |
| `fullscreen:` | An element shown full screen |
| `popover-open:` | An open popover |
| `inert:` | An `inert` element, and everything inside it |

```preview
<details class="max-w-sm rounded-lg border border-gray-3 p-4 open:(bg-amber-1 ring-2 ring-amber-4) dark:(border-gray-8 open:bg-amber-11)">
  <summary class="cursor-pointer font-semibold">Click to open: the box turns amber</summary>
  <p class="mt-2 text-sm">open: styles the details element while it's open.</p>
</details>
```

## Several at once {#several}

States combine with each other and with every other variant. All of them must be true:

```html
<button class="hover:(bg-blue-7 shadow-lg) dark:hover:bg-blue-4 disabled:opacity-50">
```

`dark:hover:bg-blue-4` applies on hover **in dark mode**. When several classes share a state, write the state once with a [variant group](/variants#variant-groups) (1.1.1 beta): `hover:(bg-blue-7 shadow-lg)`.

## The opposite: not- {#not}

Put `not-` in front of a state to style the element when it's **not** in that state: `not-disabled:hover:bg-blue-7` darkens on hover only when the button is usable, and `not-focus:opacity-70` dims a field until it's focused.

## Which state wins {#which-wins}

When two states set the same thing, the one further down the list in [Which class wins](/variants#which-class-wins) wins: `active:` beats `hover:`, so a pressed button shows its pressed color even though the mouse is over it too. `disabled:` beats every other state.

## On React Native {#on-react-native}

`active:` (while a `Pressable` is pressed), `hover:` (with a mouse or trackpad), `focus:` and `disabled:` work on a phone. `disabled:` looks at the element's own `disabled` prop. The other states on this page do nothing there, with no error; they work on Expo Web. See [Variants on React Native](/variants#on-react-native).

## Try it {#try-it}

In the [Playground](/playground), make a button with `bg-emerald-6 px-4 py-2 text-white`, then add `hover:bg-emerald-7`, `active:scale-95` and `focus-visible:outline-2 focus-visible:outline-emerald-6` one at a time, and test each with the mouse and the Tab key.

## Common mistakes {#common-mistakes}

- **`focus:` for focus rings.** A ring after every mouse click looks like a bug. Use `focus-visible:`.
- **Only `hover:` on a phone app or touch site.** Touch screens can't hover; give the same look to `active:`.
- **A state with no transition.** The change is instant and jumpy; add `transition` or `transition-colors`.
- **Styling the child of a hovered element with `hover:`.** `hover:` is about the element itself. For "when the card is hovered, color the icon inside", see [Group, peer and has](/group-peer-has).

## Recap {#recap}

- A state is a variant: `hover:`, `active:`, `focus-visible:` in front of any class.
- Forms have their own: `disabled:`, `checked:`, `user-invalid:`, `placeholder-shown:` and more.
- States combine (`dark:hover:`), flip with `not-`, and group with `hover:(…)`.
- On a phone: `active:`, `hover:` with a mouse, `focus:` and `disabled:`.
