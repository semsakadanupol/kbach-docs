---
title: Lists
description: Give a list its bullets or numbers back, and color them.
---

```preview mark="list-disc list-decimal pl-5 marker:text-sky-6"
<div class="grid grid-cols-2 gap-6 text-gray-12 dark:text-gray-2">
  <ul class="list-disc space-y-1 pl-5 marker:text-sky-6">
    <li>Rice</li>
    <li>Fish</li>
    <li>Pepper</li>
  </ul>
  <ol class="list-decimal space-y-1 pl-5 marker:text-sky-6">
    <li>Wash the rice</li>
    <li>Add water</li>
    <li>Wait</li>
  </ol>
</div>
```

Kbach's reset takes the bullets off, because menus and most lists in an app have none. `list-disc` puts them back, and `pl-5` makes room for them.

`marker:` styles the bullet or the number itself.

::classes list-disc list-decimal list-square list-none list-inside list-outside list-image-none

`list-inside` puts the bullet in the line of text, so it needs no padding. A long item then wraps under its bullet.

## On React Native {#react-native}

There are no bullets there. Draw one with a `<Text>•</Text>` in a `flex-row`.

## Example: a list of features {#putting-it-together}

With an icon for each bullet, the list needs no `list-*` class:

```preview mark="space-y-3 flex gap-3 shrink-0"
<ul class="space-y-3 text-gray-12 dark:text-gray-2">
  <li class="flex gap-3">
    <kb-icon name="check" class="mt-0.5 size-5 shrink-0 text-emerald-6"></kb-icon>
    Free delivery in Phnom Penh
  </li>
  <li class="flex gap-3">
    <kb-icon name="check" class="mt-0.5 size-5 shrink-0 text-emerald-6"></kb-icon>
    Send it back within 30 days
  </li>
</ul>
```

`<kb-icon>` is one of [Kbach's icons](/icons).
