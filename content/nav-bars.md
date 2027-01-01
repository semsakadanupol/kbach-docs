---
title: Nav bars
description: The bar at the top of a site, a menu for the phone, tabs, and the line that says where you are.
---

```preview
<header class="flex items-center justify-between gap-4 rounded-xl bg-white px-4 py-3 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <a href="#" class="text-lg font-bold text-gray-12 dark:text-white">Kampot</a>
  <nav class="flex gap-3 text-sm sm:gap-5 font-medium text-gray-8 dark:text-gray-3">
    <a href="#" aria-current="page" class="aria-[current=page]:text-indigo-7 dark:aria-[current=page]:text-indigo-4">Home</a>
    <a href="#" class="hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Menu</a>
    <a href="#" class="hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Contact</a>
  </nav>
</header>
```

`justify-between` puts the name at one end and the links at the other. `aria-current="page"` marks the page you're on: a screen reader says it, and [`aria-[current=page]:`](/attribute-variants#aria) gives it a color.

## With a menu on a phone {#mobile}

Make your window narrow. The links go, and a button comes. Then click it:

```preview mark="hidden sm:flex sm:hidden group group-open:hidden hidden group-open:block"
<header class="rounded-xl bg-white text-sm font-medium text-gray-12 ring-1 ring-gray-3 dark:(bg-gray-10 text-white ring-gray-8)">
  <div class="hidden items-center justify-between px-5 py-3 sm:flex">
    <a href="#" class="text-lg font-bold">Kampot</a>
    <nav class="flex gap-5">
      <a href="#">Home</a>
      <a href="#">Menu</a>
      <a href="#">Contact</a>
    </nav>
  </div>
  <details class="group sm:hidden">
    <summary class="flex cursor-pointer list-none items-center justify-between px-5 py-3">
      <span class="text-lg font-bold">Kampot</span>
      <kb-icon name="menu" class="size-6 group-open:hidden"></kb-icon>
      <kb-icon name="close" class="hidden size-6 group-open:block"></kb-icon>
    </summary>
    <nav class="border-t border-gray-3 p-2 dark:border-gray-8">
      <a href="#" class="block rounded-lg px-3 py-3 active:bg-gray-2 dark:active:bg-gray-9">Home</a>
      <a href="#" class="block rounded-lg px-3 py-3 active:bg-gray-2 dark:active:bg-gray-9">Menu</a>
      <a href="#" class="block rounded-lg px-3 py-3 active:bg-gray-2 dark:active:bg-gray-9">Contact</a>
    </nav>
  </details>
</header>
```

There's no JavaScript. `<details>` opens and closes by itself, and `group-open:` changes the icon.

## It stays at the top {#sticky}

```html
<header class="sticky top-0 z-10 border-b border-gray-3 bg-white/90 backdrop-blur-md">…</header>
```

`sticky top-0` holds the bar while the page scrolls under it, and `z-10` keeps it above. `bg-white/90 backdrop-blur-md` lets a little of the page shine through. Then give your headings `scroll-mt-20`, so a link doesn't [land under the bar](/scrolling#scroll-margin-and-padding).

## Tabs {#tabs}

```preview mark="border-b-2 border-indigo-6 border-transparent -mb-px"
<div class="flex gap-6 border-b border-gray-3 text-sm font-medium text-gray-7 dark:(border-gray-8 text-gray-4)">
  <a href="#tabs" aria-current="page" class="-mb-px border-b-2 border-indigo-6 py-3 text-indigo-7 dark:(border-indigo-4 text-indigo-4)">Orders</a>
  <a href="#tabs" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Payments</a>
  <a href="#tabs" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Settings</a>
</div>
```

Each tab has a line of the same width, and only one has a color. So nothing moves when you switch. `-mb-px` puts that line on top of the long one.

## Where am I? {#breadcrumb}

```preview mark="flex flex-wrap items-center gap-2"
<nav aria-label="You are here">
  <ol class="flex flex-wrap items-center gap-2 text-sm text-gray-7 dark:text-gray-4">
    <li><a href="#breadcrumb" class="hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Shop</a></li>
    <li aria-hidden="true">/</li>
    <li><a href="#breadcrumb" class="hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Kitchen</a></li>
    <li aria-hidden="true">/</li>
    <li aria-current="page" class="font-medium text-gray-12 dark:text-white">Teapots</li>
  </ol>
</nav>
```

## Page numbers {#pagination}

```preview mark="grid size-11 place-items-center"
<nav aria-label="Pages" class="flex items-center gap-1 text-sm font-medium text-gray-12 dark:text-white">
  <a href="#pagination" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" aria-label="Previous page"><kb-icon name="chevron-left" class="size-5"></kb-icon></a>
  <a href="#pagination" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">1</a>
  <a href="#pagination" aria-current="page" class="grid size-11 place-items-center rounded-lg bg-indigo-7 text-white">2</a>
  <a href="#pagination" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">3</a>
  <a href="#pagination" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" aria-label="Next page"><kb-icon name="chevron-right" class="size-5"></kb-icon></a>
</nav>
```

## In a phone app {#react-native}

Going from screen to screen is the job of [Expo Router](https://docs.expo.dev/router/introduction/), which has tabs and headers of its own. A row of tabs inside one screen is yours to make:

```tsx title="Tabs.tsx"
import { Pressable, Text, View } from 'react-native';
import { clsx } from 'kbach-react-native';

export function Tabs({ names, open, onOpen }: { names: string[]; open: string; onOpen: (name: string) => void }) {
  return (
    <View className="flex-row rounded-xl bg-gray-2 p-1 dark:bg-gray-10">
      {names.map((name) => (
        <Pressable key={name} onPress={() => onOpen(name)} className={clsx('flex-1 items-center rounded-lg py-3', name === open && 'bg-white dark:bg-gray-8')}>
          <Text className="font-semibold text-gray-12 dark:text-white">{name}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```
