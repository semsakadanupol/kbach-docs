---
title: Badges and alerts
description: Small labels that show a state, and messages that say what happened.
---

```preview
<div class="flex flex-wrap items-center gap-3 text-sm font-medium">
  <span class="rounded-full bg-emerald-2 px-3 py-1 text-emerald-9 dark:(bg-emerald-10 text-emerald-3)">Paid</span>
  <span class="rounded-full bg-amber-2 px-3 py-1 text-amber-9 dark:(bg-amber-10 text-amber-3)">Waiting</span>
  <span class="rounded-full bg-rose-2 px-3 py-1 text-rose-9 dark:(bg-rose-10 text-rose-3)">Failed</span>
  <span class="rounded-full bg-gray-3 px-3 py-1 text-gray-10 dark:(bg-gray-8 text-gray-2)">Draft</span>
</div>
```

A **badge** is a word in a colored pill. Take one color: shade `2` behind, and shade `9` for the text. In dark mode it's the other way: `10` behind, and `3` for the text.

Always write the word too. A color alone says nothing to someone who can't see it.

## More badges {#badges}

```preview mark="inline-flex items-center gap-1.5 size-2 rounded-full"
<div class="flex flex-wrap items-center gap-3 text-sm font-medium text-gray-12 dark:text-white">
  <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ring-gray-4 dark:ring-gray-7">
    <span class="size-2 rounded-full bg-emerald-6"></span>
    Open now
  </span>
  <span class="rounded-md bg-indigo-7 px-2 py-0.5 text-xs font-semibold text-white">New</span>
  <span class="inline-flex items-center gap-1 rounded-full bg-gray-3 py-1 pr-1 pl-3 dark:bg-gray-8">
    Vegan
    <button class="grid size-6 place-items-center rounded-full hover:bg-gray-4 active:bg-gray-5 dark:(hover:bg-gray-7 active:bg-gray-6)" type="button" aria-label="Remove Vegan"><kb-icon name="close" class="size-4"></kb-icon></button>
  </span>
</div>
```

## A count on an icon {#count}

```preview mark="relative absolute -top-1 -right-1"
<button class="relative grid size-11 place-items-center rounded-lg text-gray-12 hover:bg-gray-2 active:bg-gray-3 dark:(text-white hover:bg-gray-9 active:bg-gray-8)" type="button" aria-label="Messages, 3 new">
  <kb-icon name="bell" class="size-6"></kb-icon>
  <span class="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-7 px-1 text-xs font-bold text-white">3</span>
</button>
```

`min-w-5` keeps it round for one digit, and lets it grow for `12` or `99+`.

## An alert {#alert}

An **alert** is a message in the page. It says what happened, and what to do:

```preview mark="flex gap-3 rounded-xl border p-4"
<div class="space-y-3 text-sm">
  <div role="status" class="flex gap-3 rounded-xl border border-emerald-4 bg-emerald-1 p-4 text-emerald-10 dark:(border-emerald-9 bg-emerald-11 text-emerald-2)">
    <kb-icon name="check-circle" class="size-5 shrink-0"></kb-icon>
    <p><strong>Saved.</strong> Your changes are on the page now.</p>
  </div>
  <div role="alert" class="flex gap-3 rounded-xl border border-rose-4 bg-rose-1 p-4 text-rose-10 dark:(border-rose-9 bg-rose-11 text-rose-2)">
    <kb-icon name="info" class="size-5 shrink-0"></kb-icon>
    <p><strong>The card didn't work.</strong> Check the number, or use another card.</p>
  </div>
</div>
```

- `shrink-0` keeps the icon whole when the text is long.
- `role="alert"` makes a screen reader say it at once. `role="status"` waits until it's done talking. Use `alert` only when something is wrong.

## A message that comes and goes {#toast}

It sits over the page, in a corner:

```html
<div class="fixed inset-x-4 bottom-4 rounded-xl bg-gray-12 px-4 py-3 text-white shadow-xl motion-safe:animate-fade-in-up sm:(right-4 left-auto w-80)" role="status">
  Link copied
</div>
```

On a phone it's as wide as the screen, with 16px at each side. From 640px it's a small box at the right. Showing it, and taking it away again, needs a little JavaScript.

## In a phone app {#react-native}

```tsx title="Badge.tsx"
import { Text, View } from 'react-native';

export function Badge({ label }: { label: string }) {
  return (
    <View className="self-start rounded-full bg-emerald-2 px-3 py-1 dark:bg-emerald-10">
      <Text className="text-sm font-medium text-emerald-9 dark:text-emerald-3">{label}</Text>
    </View>
  );
}
```

`self-start` keeps it as wide as its word. Without it, it's as wide as the screen.
