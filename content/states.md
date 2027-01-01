---
title: Hover, focus and states
nav: Hover, focus, states
description: Change how something looks while it's pointed at, pressed, reached with the keyboard, checked, turned off or filled in wrong.
---

```preview mark="hover:bg-indigo-8 active:(scale-95 bg-indigo-9) focus-visible:(outline-2 outline-offset-2 outline-indigo-6)"
<button class="rounded-lg bg-indigo-7 px-5 py-3 font-semibold text-white transition hover:bg-indigo-8 active:(scale-95 bg-indigo-9) focus-visible:(outline-2 outline-offset-2 outline-indigo-6)" type="button">Point, press, or Tab to me</button>
```

Three moments, three looks: a darker color under the pointer, a small push when it's pressed, and a line around it for people who use the keyboard. [`transition`](/transitions-animation) makes each change smooth.

## Find the variant you need {#i-want-to}

| When… | Use |
| :-- | :-- |
| The pointer is on it | `hover:` |
| It's pressed, with a mouse or a finger | `active:` |
| The keyboard reached it | `focus-visible:` |
| Someone is in this field | `focus:` |
| Someone is in a field inside this box | `focus-within:` |
| It can't be used now | `disabled:` |
| A checkbox is on | `checked:` |
| What was typed is wrong | `user-invalid:` |
| A `<details>` or a dialog is open | `open:` |

## Point, press, focus {#interaction}

- **`hover:`** does nothing on a phone, because a finger can't point. Never hide something important behind it.
- **`active:`** works for a finger too, so every button should have it.
- **`focus-visible:`** is for buttons and links. With `focus:`, a line would stay after every click.

`focus-within:` lights up a whole box while you type in it:

```preview mark="focus-within:(border-indigo-6 outline-2 outline-indigo-6/30)"
<label class="flex h-11 max-w-xs items-center gap-2 rounded-lg border border-gray-4 bg-white px-3 text-gray-12 focus-within:(border-indigo-6 outline-2 outline-indigo-6/30) dark:(border-gray-7 bg-gray-10 text-white)">
  <kb-icon name="search" class="size-5 text-gray-7"></kb-icon>
  <input aria-label="Search" placeholder="Click here" class="w-full min-w-0 bg-transparent outline-none" />
</label>
```

## Fields {#form-states}

Type half an email address, then click somewhere else:

```preview mark="user-invalid:border-rose-6 user-valid:border-emerald-6"
<input type="email" required aria-label="Email" placeholder="you@example.com" class="h-11 w-full max-w-xs rounded-lg border-2 border-gray-4 bg-white px-3 text-gray-12 user-invalid:border-rose-6 user-valid:border-emerald-6 dark:(border-gray-7 bg-gray-10 text-white)" />
```

`user-invalid:` waits until someone has typed. `invalid:` doesn't, so an empty form is red before anyone has touched it.

| Variant | When it applies |
| :-- | :-- |
| `disabled:` `enabled:` | It can't, or can, be used |
| `checked:` | A checkbox or a radio button is on |
| `indeterminate:` | A checkbox is half on, set by a script |
| `user-valid:` `user-invalid:` | It's right or wrong, once someone has filled it in |
| `valid:` `invalid:` | It's right or wrong, from the start |
| `in-range:` `out-of-range:` | A number is inside, or outside, `min` and `max` |
| `required:` `optional:` | It must, or needn't, be filled in |
| `read-only:` | It can't be edited |
| `placeholder-shown:` | It's empty, so the placeholder shows |
| `autofill:` | The browser filled it in |
| `default:` | It's the one chosen from the start |

## Open and closed {#element-states}

```preview mark="open:bg-sky-2"
<details class="max-w-sm rounded-xl border border-gray-3 p-4 text-gray-12 open:bg-sky-2 dark:(border-gray-8 text-white open:bg-sky-11)">
  <summary class="cursor-pointer font-semibold">When do you open?</summary>
  <p class="mt-2 text-sm">Every day at eight.</p>
</details>
```

| Variant | When it applies |
| :-- | :-- |
| `open:` | A `<details>`, a `<dialog>` or a popover is open |
| `popover-open:` | A popover is open |
| `target:` | The page's address ends with its `#id` |
| `visited:` | The link was opened before |
| `fullscreen:` | It fills the screen |
| `inert:` | It has `inert`, or is inside something that has |

## When it's not {#not}

`not-disabled:hover:bg-sky-9` gets darker under the pointer, but not while the button is turned off.

## On React Native {#on-react-native}

`active:`, `focus:`, `disabled:`, and `hover:` with a mouse. [The details](/variants#on-react-native).
