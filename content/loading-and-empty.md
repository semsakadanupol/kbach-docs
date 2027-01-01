---
title: Loading and empty
description: What to show while something loads, when there's nothing yet, and when it went wrong.
---

```preview mark="motion-safe:animate-pulse"
<div class="max-w-sm rounded-2xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)" aria-busy="true" aria-label="Loading">
  <div class="flex items-center gap-4 motion-safe:animate-pulse">
    <div class="size-12 rounded-full bg-gray-3 dark:bg-gray-8"></div>
    <div class="flex-1 space-y-2">
      <div class="h-4 w-2/3 rounded bg-gray-3 dark:bg-gray-8"></div>
      <div class="h-3 w-1/2 rounded bg-gray-3 dark:bg-gray-8"></div>
    </div>
  </div>
</div>
```

These gray boxes are a **skeleton**: they have the shape of what's coming. People see that something is on its way, and nothing jumps when it arrives. Give each box the size of the real thing.

`animate-pulse` makes them fade in and out, and `motion-safe:` keeps them still for [people who want less motion](/transitions-animation#reduced-motion).

## Which one? {#which}

| It takes… | Show |
| :-- | :-- |
| Less than about a second | Nothing. A spinner that flashes is worse |
| A little longer, and you know the shape | A skeleton |
| A little longer, after a button | [A spinner in the button](#spinner) |
| Long, and you know how much is done | [A bar](#progress) |

## A spinner {#spinner}

```preview mark="animate-spin"
<div class="flex flex-wrap items-center gap-8 text-indigo-7 dark:text-indigo-4">
  <kb-icon name="loader" class="size-8 animate-spin" role="img" aria-label="Loading"></kb-icon>
  <div class="size-8 animate-spin rounded-full border-4 border-indigo-3 border-t-indigo-7" role="img" aria-label="Loading"></div>
  <button disabled class="inline-flex items-center gap-2 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white disabled:cursor-wait" type="button"><kb-icon name="loader" class="size-5 animate-spin"></kb-icon> Sending…</button>
</div>
```

The second needs no icon: it's a round box with a border, and one side in another color.

## A bar {#progress}

```preview mark="overflow-hidden rounded-full h-full transition-[width]"
<div id="upload" class="max-w-sm text-sm font-medium text-gray-12 dark:text-white">
  <div class="flex justify-between"><span>Uploading photos</span><span id="percent" class="tabular-nums">60%</span></div>
  <div role="progressbar" aria-label="Uploading photos" aria-valuenow="60" class="mt-2 h-2 overflow-hidden rounded-full bg-gray-3 dark:bg-gray-8">
    <div class="h-full rounded-full bg-indigo-7 transition-[width]" style="width: 60%"></div>
  </div>
  <button class="mt-4 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Start again</button>
</div>
```

```js tab="JavaScript" title="upload.js"
const upload = document.querySelector('#upload');
const bar = upload.querySelector('[role=progressbar]');

function setProgress(percent) {
  bar.setAttribute('aria-valuenow', String(percent));
  bar.querySelector('div').style.width = percent + '%';
  upload.querySelector('#percent').textContent = percent + '%';
}

// Only for show: 10% more, a few times a second. Call setProgress from your own work.
let timer;
upload.querySelector('button').addEventListener('click', () => {
  let percent = 0;
  setProgress(0);
  clearInterval(timer);
  timer = window.setInterval(() => {
    percent += 10;
    setProgress(percent);
    if (percent === 100) clearInterval(timer);
  }, 300);
});
```

```ts tab="TypeScript" title="upload.ts"
const upload = document.querySelector('#upload')!;
const bar = upload.querySelector('[role=progressbar]')!;

function setProgress(percent: number) {
  bar.setAttribute('aria-valuenow', String(percent));
  bar.querySelector('div')!.style.width = percent + '%';
  upload.querySelector('#percent')!.textContent = percent + '%';
}

// Only for show: 10% more, a few times a second. Call setProgress from your own work.
let timer: number | undefined;
upload.querySelector('button')!.addEventListener('click', () => {
  let percent = 0;
  setProgress(0);
  clearInterval(timer);
  timer = window.setInterval(() => {
    percent += 10;
    setProgress(percent);
    if (percent === 100) clearInterval(timer);
  }, 300);
});
```

```tsx tab="React" title="ProgressBar.tsx"
export function ProgressBar({ label, percent }: { label: string; percent: number }) {
  return (
    <div className="max-w-sm text-sm font-medium text-gray-12 dark:text-white">
      <div className="flex justify-between">
        <span>{label}</span>
        <span className="tabular-nums">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={percent}
        className="mt-2 h-2 overflow-hidden rounded-full bg-gray-3 dark:bg-gray-8"
      >
        <div
          className="h-full rounded-full bg-indigo-7 transition-[width]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
```

The width changes all the time, so it's a [`style`, not a class](/dynamic-classes#style). [Where does a script go?](/plain-html#scripts)

## Nothing here yet {#empty}

An empty list looks broken. Say what will be here, and how to start:

```preview mark="border-2 border-dashed p-10 text-center"
<div class="mx-auto flex max-w-md flex-col items-center rounded-2xl border-2 border-dashed border-gray-4 p-10 text-center dark:border-gray-7">
  <kb-icon name="inbox" class="size-10 text-gray-7 dark:text-gray-4"></kb-icon>
  <h3 class="mt-4 font-semibold text-gray-12 dark:text-white">No orders yet</h3>
  <p class="mt-1 text-gray-8 dark:text-gray-3">When someone buys from you, you see it here.</p>
  <button class="mt-5 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Add your first product</button>
</div>
```

With no JavaScript, [`empty:`](/position#empty) hides a box that has nothing in it.

## It went wrong {#error}

```preview
<div role="alert" class="mx-auto max-w-md rounded-2xl bg-white p-6 text-center ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <h3 class="font-semibold text-gray-12 dark:text-white">We couldn't get your orders</h3>
  <p class="mt-1 text-gray-8 dark:text-gray-3">Look at your connection, then try again. Nothing is lost.</p>
  <button class="mt-5 rounded-lg border border-gray-4 px-4 py-2 font-semibold text-gray-12 hover:bg-gray-2 active:bg-gray-3 dark:(border-gray-7 text-white hover:bg-gray-9 active:bg-gray-8)" type="button">Try again</button>
</div>
```

Three things: what happened, what to do, and a button to do it.

## In a phone app {#react-native}

`animate-*` does nothing there. React Native has a spinner of its own:

```tsx title="Loading.tsx"
import { ActivityIndicator, Text, View } from 'react-native';

export function Loading() {
  return (
    <View className="flex-1 items-center justify-center gap-3">
      <ActivityIndicator size="large" />
      <Text className="text-gray-8 dark:text-gray-3">Getting your orders…</Text>
    </View>
  );
}
```

A skeleton is plain `View`s with a background. To make it fade in and out, use `Animated`.
