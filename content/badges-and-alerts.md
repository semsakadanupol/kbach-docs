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

## In a list {#list}

```preview mark="sm:(flex items-center justify-between gap-4) truncate min-w-0"
<ul class="divide-y divide-gray-3 rounded-2xl bg-white text-gray-12 ring-1 ring-gray-3 dark:(divide-gray-8 bg-gray-10 text-white ring-gray-8)">
  <li class="flex items-center gap-4 p-4">
    <img src="/examples/teapot.svg" alt="" class="size-11 shrink-0 rounded-lg object-cover" />
    <div class="min-w-0 flex-1 sm:(flex items-center justify-between gap-4)">
      <div class="min-w-0"><p class="truncate font-medium">Clay teapot</p><p class="text-sm text-gray-7 dark:text-gray-4">Dara, today</p></div>
      <span class="mt-2 inline-block rounded-full bg-emerald-2 px-2.5 py-0.5 text-xs font-medium text-emerald-9 sm:mt-0 dark:(bg-emerald-10 text-emerald-3)">Paid</span>
    </div>
    <p class="w-14 text-right font-medium tabular-nums">$24</p>
  </li>
  <li class="flex items-center gap-4 p-4">
    <img src="/examples/noodles.svg" alt="" class="size-11 shrink-0 rounded-lg object-cover" />
    <div class="min-w-0 flex-1 sm:(flex items-center justify-between gap-4)">
      <div class="min-w-0"><p class="truncate font-medium">Noodle bowl, set of four</p><p class="text-sm text-gray-7 dark:text-gray-4">Sokha, yesterday</p></div>
      <span class="mt-2 inline-block rounded-full bg-amber-2 px-2.5 py-0.5 text-xs font-medium text-amber-9 sm:mt-0 dark:(bg-amber-10 text-amber-3)">Waiting</span>
    </div>
    <p class="w-14 text-right font-medium tabular-nums">$36</p>
  </li>
  <li class="flex items-center gap-4 p-4">
    <img src="/examples/farm.svg" alt="" class="size-11 shrink-0 rounded-lg object-cover" />
    <div class="min-w-0 flex-1 sm:(flex items-center justify-between gap-4)">
      <div class="min-w-0"><p class="truncate font-medium">Farm visit for two</p><p class="text-sm text-gray-7 dark:text-gray-4">Vanna, Monday</p></div>
      <span class="mt-2 inline-block rounded-full bg-rose-2 px-2.5 py-0.5 text-xs font-medium text-rose-9 sm:mt-0 dark:(bg-rose-10 text-rose-3)">Failed</span>
    </div>
    <p class="w-14 text-right font-medium tabular-nums">$18</p>
  </li>
</ul>
```

On a phone the badge goes under the name, so the name keeps its room. From 640px it's in the same row. `min-w-0` and `truncate` cut a long name with `…`, in place of pushing the price off the screen.

## More badges {#badges}

```preview mark="inline-flex items-center gap-1.5 size-2 rounded-full"
<div class="flex flex-wrap items-center gap-3 text-sm font-medium text-gray-12 dark:text-white">
  <span class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 ring-1 ring-gray-4 dark:ring-gray-7">
    <span class="size-2 rounded-full bg-emerald-6"></span>
    Open now
  </span>
  <span class="rounded-md bg-indigo-7 px-2 py-0.5 text-xs font-semibold text-white">New</span>
</div>
```

## Tags to take away {#tags}

What someone picked, with a button to take each one away. Press a cross:

```preview mark="pr-1 pl-3 size-6"
<div class="flex flex-wrap gap-2 text-sm font-medium text-gray-12 dark:text-white">
  <span class="inline-flex items-center gap-1 rounded-full bg-gray-3 py-1 pr-1 pl-3 dark:bg-gray-8">
    Vegan
    <button data-remove class="grid size-6 place-items-center rounded-full hover:bg-gray-4 active:bg-gray-5 dark:(hover:bg-gray-7 active:bg-gray-6)" type="button" aria-label="Remove Vegan"><kb-icon name="close" class="size-4"></kb-icon></button>
  </span>
  <span class="inline-flex items-center gap-1 rounded-full bg-gray-3 py-1 pr-1 pl-3 dark:bg-gray-8">
    Spicy
    <button data-remove class="grid size-6 place-items-center rounded-full hover:bg-gray-4 active:bg-gray-5 dark:(hover:bg-gray-7 active:bg-gray-6)" type="button" aria-label="Remove Spicy"><kb-icon name="close" class="size-4"></kb-icon></button>
  </span>
  <span class="inline-flex items-center gap-1 rounded-full bg-gray-3 py-1 pr-1 pl-3 dark:bg-gray-8">
    Under $5
    <button data-remove class="grid size-6 place-items-center rounded-full hover:bg-gray-4 active:bg-gray-5 dark:(hover:bg-gray-7 active:bg-gray-6)" type="button" aria-label="Remove Under $5"><kb-icon name="close" class="size-4"></kb-icon></button>
  </span>
</div>
```

```js tab="JavaScript" title="tags.js"
for (const button of document.querySelectorAll('[data-remove]')) {
  button.addEventListener('click', () => button.parentElement.remove());
}
```

```ts tab="TypeScript" title="tags.ts"
for (const button of document.querySelectorAll('[data-remove]')) {
  button.addEventListener('click', () => button.parentElement!.remove());
}
```

```tsx tab="React" title="Tags.tsx"
import { useState } from 'react';
import { Icon } from 'kbach-icons/react';

export function Tags({ start }: { start: string[] }) {
  const [tags, setTags] = useState(start);

  return (
    <div className="flex flex-wrap gap-2 text-sm font-medium text-gray-12 dark:text-white">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-gray-3 py-1 pr-1 pl-3 dark:bg-gray-8"
        >
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => setTags(tags.filter((other) => other !== tag))}
            className="grid size-6 place-items-center rounded-full hover:bg-gray-4 active:bg-gray-5 dark:(hover:bg-gray-7 active:bg-gray-6)"
          >
            <Icon name="close" className="size-4" />
          </button>
        </span>
      ))}
    </div>
  );
}
```

[Where does a script go?](/plain-html#scripts)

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

Press the button, and look at the corner of your screen:

```preview mark="fixed inset-x-4 bottom-4 invisible opacity-0 data-open:(visible translate-y-0 opacity-100)"
<button id="copy" class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Copy the link</button>
<div id="message" role="status" class="invisible fixed inset-x-4 bottom-4 z-50 translate-y-4 rounded-xl bg-gray-12 px-4 py-3 text-white opacity-0 shadow-xl ring-1 ring-white/20 transition-all duration-300 data-open:(visible translate-y-0 opacity-100) motion-reduce:transition-none sm:(right-4 left-auto w-80)"></div>
```

```js tab="JavaScript" title="toast.js"
const toast = document.querySelector('#message');
let timer;

function showToast(text) {
  toast.textContent = text;
  toast.dataset.open = '';
  clearTimeout(timer);
  timer = window.setTimeout(() => delete toast.dataset.open, 3000);
}

document.querySelector('#copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(location.href);
  showToast('Link copied');
});
```

```ts tab="TypeScript" title="toast.ts"
const toast = document.querySelector<HTMLElement>('#message')!;
let timer: number | undefined;

function showToast(text: string) {
  toast.textContent = text;
  toast.dataset.open = '';
  clearTimeout(timer);
  timer = window.setTimeout(() => delete toast.dataset.open, 3000);
}

document.querySelector('#copy')!.addEventListener('click', async () => {
  await navigator.clipboard.writeText(location.href);
  showToast('Link copied');
});
```

```tsx tab="React" title="CopyLink.tsx"
import { useEffect, useState } from 'react';

export function CopyLink() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), 3000);
    return () => clearTimeout(timer);
  }, [open]);

  async function copy() {
    await navigator.clipboard.writeText(location.href);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9"
      >
        Copy the link
      </button>
      <div
        role="status"
        data-open={open || undefined}
        className="invisible fixed inset-x-4 bottom-4 z-50 translate-y-4 rounded-xl bg-gray-12 px-4 py-3 text-white opacity-0 shadow-xl ring-1 ring-white/20 transition-all duration-300 data-open:(visible translate-y-0 opacity-100) motion-reduce:transition-none sm:(right-4 left-auto w-80)"
      >
        {open && 'Link copied'}
      </div>
    </>
  );
}
```

- On a phone it's as wide as the screen, with 16px at each side. From 640px it's a small box at the right.
- `invisible opacity-0` hides it. The script adds `data-open`, and [`data-open:`](/attribute-variants) brings it in. After three seconds it goes again.
- Call `showToast('…')` from anywhere in your script, with your own words.
- Copying works on `https://` and on your own computer. A browser doesn't allow it on a plain `http://` site.

[Where does a script go?](/plain-html#scripts)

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
