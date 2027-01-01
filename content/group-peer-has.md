---
title: Group, peer and has
nav: Group, peer, has
description: Style one element when something happens to another, like its card, the field before it, or what's inside it.
---

```preview mark="group group-hover:translate-x-2"
<a href="#group" class="group flex max-w-sm items-center justify-between rounded-xl bg-sky-8 p-5 font-semibold text-white">
  Point anywhere on this card
  <kb-icon name="arrow-right" class="size-6 transition group-hover:translate-x-2"></kb-icon>
</a>
```

The arrow moves when the **card** is pointed at. The card is marked with `group`, and the arrow uses `group-hover:`.

## Find the variant you need {#i-want-to}

| I want to style… | Use |
| :-- | :-- |
| An arrow, when the card **around** it is pointed at | `group`, then `group-hover:` |
| A message, when the field **before** it is wrong | `peer`, then `peer-invalid:` |
| A card, when something **inside** it is checked | `has-checked:` |
| Every child, from the parent | `*:` |

## The card around it {#group}

`group` has no look. It only says "watch this one". Any state can follow `group-`: `group-focus-visible:`, `group-active:`, `group-aria-expanded:`, `group-data-open:`.

### A group in a group {#named-groups}

An element watches the nearest `group`. To choose another, give it a name: `group/card` on the card, and `group-hover/card:` on the element.

## The field before it {#peer}

```preview mark="peer peer-user-invalid:block"
<div class="max-w-xs">
  <input type="email" aria-label="Email" placeholder="Type half an email" class="peer h-11 w-full rounded-lg border border-gray-4 bg-white px-3 text-gray-12 user-invalid:border-rose-6 dark:(border-gray-7 bg-gray-10 text-white)" />
  <p class="mt-2 hidden text-sm text-rose-7 peer-user-invalid:block dark:text-rose-4">That's not a whole address yet.</p>
</div>
```

Mark the field with `peer`. What reacts must come **after** it, in the same parent. A peer can have a name too: `peer/email`, `peer-invalid/email:`.

### Example: a switch {#switch}

It's a checkbox, hidden from sight, with a drawing after it. A keyboard and a screen reader still work:

```preview mark="peer peer-checked:(bg-emerald-7 after:translate-x-5)"
<label class="flex cursor-pointer items-center gap-3 font-medium text-gray-12 dark:text-white">
  <input type="checkbox" class="peer sr-only" />
  <span class="relative h-7 w-12 rounded-full bg-gray-5 transition-colors after:(absolute top-1 left-1 size-5 rounded-full bg-white transition-transform) peer-checked:(bg-emerald-7 after:translate-x-5) peer-focus-visible:(outline-2 outline-offset-2 outline-emerald-7)"></span>
  Send me news
</label>
```

## What's inside it {#has}

```preview mark="has-checked:(border-indigo-6 bg-indigo-2)"
<div class="grid max-w-sm gap-3 font-medium text-gray-12 dark:text-white">
  <label class="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-gray-3 p-4 has-checked:(border-indigo-6 bg-indigo-2) dark:(border-gray-8 has-checked:(border-indigo-5 bg-indigo-11))"><input type="radio" name="has-plan" checked class="size-4 accent-indigo-6" /> Pick it up</label>
  <label class="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-gray-3 p-4 has-checked:(border-indigo-6 bg-indigo-2) dark:(border-gray-8 has-checked:(border-indigo-5 bg-indigo-11))"><input type="radio" name="has-plan" class="size-4 accent-indigo-6" /> Deliver it</label>
</div>
```

Any state can follow `has-`. In brackets it takes any selector: `has-[img]:p-0` is for a box with a picture in it.

## Every child {#every-child}

`*:` goes on the parent, and styles each of its children:

```preview mark="*:(rounded-full bg-sky-8 px-4 py-2 text-white)"
<ul class="flex flex-wrap gap-2 text-sm font-medium *:(rounded-full bg-sky-8 px-4 py-2 text-white)">
  <li>Rice</li>
  <li>Mango</li>
  <li>Pepper</li>
</ul>
```

`**:` reaches everything inside, not only the children.

Here the order matters. `*:hover:underline` is for the child you point at. `hover:*:underline` is for every child, when you point at the parent.

> [!NOTE]
> `*:p-4` wins over `p-2` on the child itself.

## Anything around it {#in}

`in-focus:` applies when **any** element around it has focus. You don't have to mark one with `group`. Any state can follow `in-`, as it can after `group-`. `group-*:` and `peer-*:` are on [Every variant](/all-variants#around) with the rest.

## On React Native {#on-react-native}

None of these work on a phone. Keep the state in your code, and choose the class with it.
