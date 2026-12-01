---
title: Group, peer and has
nav: Group, peer, has
description: Style an element by the state of its parent (group-), a sibling before it (peer-), what's inside it (has-), its ancestors (in-), or style all its children at once (*:).
---

So far every variant has been about the element itself: `hover:` is "when **I** am hovered". Often you want something else: when a **card** is hovered, move the arrow **inside** it; when a checkbox is checked, color the **label next to it**; when a box **contains** a checked radio, highlight the box. These variants style one element by the state of another.

## From the parent: group {#group}

Two steps: mark the parent with the class `group`, then use `group-hover:` (or any `group-` state) on the children:

```html
<a class="group …">
  <span class="group-hover:translate-x-1">→</span>
</a>
```

Hover anywhere on this card, not just the arrow:

```preview
<a href="#" class="group flex max-w-sm items-center gap-4 rounded-xl border border-gray-3 bg-white p-4 transition hover:(border-amber-5 shadow-md) dark:(border-gray-9 bg-gray-11)">
  <span class="grid size-10 place-items-center rounded-lg bg-amber-1 text-amber-8 transition group-hover:(bg-amber-5 text-white) dark:(bg-amber-10 text-amber-3)">→</span>
  <span>
    <span class="block font-semibold text-gray-12 dark:text-white">Hover the whole card</span>
    <span class="block text-sm text-gray-7 transition group-hover:translate-x-1 dark:text-gray-4">The icon and this text react</span>
  </span>
</a>
```

`group` itself adds no style; it only marks "this is the parent to watch". Any state works after `group-`: `group-focus-visible:`, `group-active:`, `group-disabled:`, `group-first:`, `group-data-open:`, `group-aria-expanded:`, `group-has-checked:`.

### Groups inside groups {#named-groups}

When a group is inside another, say which one you mean with a name after a slash: `group/card` on the parent, `group-hover/card:` on the child.

```html
<li class="group/item">
  <a class="group/link">
    <span class="group-hover/item:visible group-hover/link:underline">…</span>
  </a>
</li>
```

## From a sibling: peer {#peer}

`peer` is the same idea for an element **next to** another one: mark the element with `peer`, then a sibling **after it** uses `peer-checked:`, `peer-focus:`, `peer-invalid:` and the rest. This switch is a hidden checkbox (the peer) and a styled `<span>` after it:

```preview
<label class="flex cursor-pointer items-center gap-3">
  <input type="checkbox" class="peer sr-only" />
  <span class="relative h-6 w-11 rounded-full bg-gray-4 transition-colors peer-checked:(bg-emerald-6 after:translate-x-5) peer-focus-visible:(ring-2 ring-emerald-4) dark:(bg-gray-8 peer-checked:bg-emerald-5) after:(absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform)"></span>
  <span class="text-sm font-medium text-gray-11 peer-checked:text-emerald-7 dark:(text-gray-3 peer-checked:text-emerald-4)">Click to switch</span>
</label>
```

Another common one, a hint that appears only while the field above it is wrong:

```preview
<div class="max-w-sm">
  <input type="email" placeholder="Type a wrong email, then click away" class="peer w-full rounded-lg border border-gray-3 px-3 py-2 dark:border-gray-8" />
  <p class="mt-1 hidden text-sm text-red-6 peer-user-invalid:block">That doesn't look like an email.</p>
</div>
```

The peer must come **before** the element that reacts: CSS can only look back at earlier siblings. Peers take names too: `peer/email`, `peer-invalid/email:`.

## From what's inside: has {#has}

`has-` turns it around: style an element by **what it contains**. `has-checked:` is "when something inside is checked":

```preview
<label class="flex max-w-sm items-center gap-3 rounded-xl border border-gray-3 p-4 transition has-checked:(border-indigo-6 bg-indigo-1) dark:(border-gray-9 has-checked:bg-indigo-11)">
  <input type="radio" name="plan-demo" class="size-4 accent-indigo-6" />
  <span class="text-sm font-medium text-gray-11 dark:text-gray-2">The card highlights when its radio is checked</span>
</label>
```

Any state works after `has-`: `has-focus-visible:`, `has-invalid:`, `has-disabled:`. For anything else, write a selector in brackets: `has-[img]:p-0` (contains an image), `has-[input:checked]:` (contains a checked input).

## From an ancestor: in {#in}

`in-` styles an element when **any** ancestor is in a state, without marking it with `group`: `in-focus:opacity-100` applies while anything around it has focus. `group-` is more precise when you need a particular parent.

## Every child at once: * and ** {#every-child}

`*:` puts a class on every **direct child**, so you write it once on the parent instead of on each child:

```html
<ul class="*:(rounded-lg bg-gray-1 px-3 py-2)">
  <li>Each</li><li>child</li><li>is styled</li>
</ul>
```

```preview
<ul class="flex gap-2 *:(rounded-lg bg-gray-2 px-3 py-2 text-sm) dark:*:bg-gray-10">
  <li>Each</li><li>child</li><li>is styled</li><li>by *:</li>
</ul>
```

`**:` reaches every descendant, however deep. A variant written **after** `*:` is a condition on the children: `*:first:pt-0` is the first child, and `*:hover:bg-gray-2` is whichever child is hovered. Written **before** it, the condition is on the parent: `hover:*:bg-gray-2` styles every child while the parent is hovered. When a child's own class and a `*:` class set the same thing, the `*:` one wins, since `*:` comes later in [Which class wins](/variants#which-class-wins).

## On React Native {#on-react-native}

A phone app has no CSS selectors, so `group-*`, `peer-*`, `has-*`, `in-*`, `*:` and `**:` do nothing there, with no error. Share the state in code instead, with a `pressed` value or React state, and pick each child's class from it. They work on Expo Web.

## Try it {#try-it}

In the [Playground](/playground), make a card with `group rounded-xl border p-4 hover:bg-gray-1` and an arrow inside it with `transition group-hover:translate-x-2`. Then add a checkbox with `peer` and a label after it with `peer-checked:font-bold`.

## Common mistakes {#common-mistakes}

- **Forgetting `group` or `peer`.** `group-hover:` does nothing until a parent has the class `group`.
- **The peer after the element.** `peer-checked:` only sees a peer that comes **before** it in the HTML.
- **`group-hover:` on the parent itself.** The parent uses plain `hover:`; `group-hover:` is for what's inside it.
- **Nested groups without names.** The inner element reacts to the nearest `group`; name them (`group/card`) to choose.

## Recap {#recap}

- `group` on a parent, `group-hover:` (or any state) on its children.
- `peer` on an element, `peer-checked:` on a sibling after it.
- `has-checked:` styles an element by what's inside; `in-focus:` by any ancestor.
- `*:` styles every direct child, `**:` every descendant.
- Name nested ones: `group/card` and `group-hover/card:`. Web only.
