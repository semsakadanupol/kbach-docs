---
title: Nav bars
description: The bar at the top of a site, a menu for the phone, tabs, and the line that says where you are.
---

```preview mark="hidden md:flex md:hidden group group-open:hidden group-open:block"
<header class="rounded-xl bg-white text-sm font-medium text-gray-12 shadow-sm ring-1 ring-gray-3 dark:(bg-gray-10 text-white ring-gray-8)">
  <div class="hidden h-16 items-center gap-8 px-5 md:flex">
    <a href="#" class="flex items-center gap-2 text-base font-bold"><kb-icon name="leaf" class="size-6 text-emerald-8 dark:text-emerald-5"></kb-icon> Kampot Pepper</a>
    <nav aria-label="Main" class="flex gap-6 text-gray-8 dark:text-gray-3">
      <a href="#" aria-current="page" class="hover:text-gray-12 active:text-gray-12 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:text-white aria-[current=page]:text-emerald-4)">Shop</a>
      <a href="#" class="hover:text-gray-12 active:text-gray-12 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:text-white aria-[current=page]:text-emerald-4)">Recipes</a>
      <a href="#" class="hover:text-gray-12 active:text-gray-12 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:text-white aria-[current=page]:text-emerald-4)">Our farms</a>
    </nav>
    <div class="ml-auto flex items-center gap-2">
      <button class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" type="button" aria-label="Search"><kb-icon name="search" class="size-5"></kb-icon></button>
      <a href="#" class="rounded-lg bg-emerald-9 px-4 py-2.5 font-semibold text-white hover:bg-emerald-10 active:bg-emerald-11 dark:(bg-emerald-8 hover:bg-emerald-9)">Order now</a>
    </div>
  </div>
  <details class="group md:hidden">
    <summary class="flex h-14 cursor-pointer list-none items-center justify-between px-4">
      <span class="flex items-center gap-2 text-base font-bold"><kb-icon name="leaf" class="size-6 text-emerald-8 dark:text-emerald-5"></kb-icon> Kampot Pepper</span>
      <kb-icon name="menu" class="size-6 group-open:hidden"></kb-icon>
      <kb-icon name="close" class="hidden size-6 group-open:block"></kb-icon>
    </summary>
    <nav aria-label="Main" class="border-t border-gray-3 p-3 text-base dark:border-gray-8">
      <a href="#" aria-current="page" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:text-emerald-9 dark:(hover:bg-gray-9 active:bg-gray-8 aria-[current=page]:text-emerald-4)">Shop</a>
      <a href="#" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:text-emerald-9 dark:(hover:bg-gray-9 active:bg-gray-8 aria-[current=page]:text-emerald-4)">Recipes</a>
      <a href="#" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:text-emerald-9 dark:(hover:bg-gray-9 active:bg-gray-8 aria-[current=page]:text-emerald-4)">Our farms</a>
      <a href="#" class="mt-3 block rounded-lg bg-emerald-9 py-3 text-center font-semibold text-white hover:bg-emerald-10 active:bg-emerald-11 dark:(bg-emerald-8 hover:bg-emerald-9)">Order now</a>
    </nav>
  </details>
</header>
```

Choose **Phone** above it, then click the bar. There's no JavaScript: `<details>` opens and closes by itself.

- `hidden md:flex` is the wide bar, from 768px. `md:hidden` is the phone's, below that.
- `group-open:` changes the icon when it's open.
- `ml-auto` pushes the button to the other end.
- `aria-current="page"` marks the page you're on. A screen reader says it, and [`aria-[current=page]:`](/attribute-variants#aria) gives it a color. Put it on the right link on each page.

`#` stands for an address. Write your own pages there: `href="/recipes"`.

## It stays at the top {#sticky}

```html
<header class="sticky top-0 z-10 border-b border-gray-3 bg-white/90 backdrop-blur-md">…</header>
```

`sticky top-0` holds the bar while the page scrolls under it, and `z-10` keeps it above. `bg-white/90 backdrop-blur-md` lets a little of the page shine through. Then give your headings `scroll-mt-20`, so a link doesn't [land under the bar](/scrolling#scroll-margin-and-padding).

## The bar at the bottom {#bottom}

A phone is held at the bottom, so that's where a thumb gets to. Many shops put their main pages there:

```preview mark="grid-cols-4 flex-col items-center pb-safe"
<nav aria-label="Main" class="mx-auto grid max-w-sm grid-cols-4 rounded-t-2xl border border-gray-3 bg-white px-2 pt-2 pb-safe text-xs font-medium text-gray-7 dark:(border-gray-8 bg-gray-10 text-gray-4)">
  <a href="#" aria-current="page" class="flex h-14 flex-col items-center justify-center gap-1 rounded-xl hover:text-gray-12 active:bg-gray-2 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:bg-gray-9 aria-[current=page]:text-emerald-4)"><kb-icon name="home" class="size-6"></kb-icon> Home</a>
  <a href="#" class="flex h-14 flex-col items-center justify-center gap-1 rounded-xl hover:text-gray-12 active:bg-gray-2 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:bg-gray-9 aria-[current=page]:text-emerald-4)"><kb-icon name="search" class="size-6"></kb-icon> Search</a>
  <a href="#" class="flex h-14 flex-col items-center justify-center gap-1 rounded-xl hover:text-gray-12 active:bg-gray-2 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:bg-gray-9 aria-[current=page]:text-emerald-4)"><kb-icon name="heart" class="size-6"></kb-icon> Saved</a>
  <a href="#" class="flex h-14 flex-col items-center justify-center gap-1 rounded-xl hover:text-gray-12 active:bg-gray-2 aria-[current=page]:text-emerald-9 dark:(hover:text-white active:bg-gray-9 aria-[current=page]:text-emerald-4)"><kb-icon name="user" class="size-6"></kb-icon> Me</a>
</nav>
```

On your page, hold it at the bottom of the screen with `fixed inset-x-0 bottom-0`, and hide it where the wide bar shows, with `md:hidden`. [`pb-safe`](/fluid-sizes#safe-areas) keeps it clear of the line at the bottom of an iPhone.

## Tabs {#tabs}

```preview mark="border-b-2 border-transparent aria-[current=page]:(border-emerald-8 text-emerald-9) -mb-px overflow-x-auto"
<nav aria-label="Orders" class="overflow-x-auto text-sm font-medium whitespace-nowrap text-gray-7 dark:text-gray-4">
  <div class="flex min-w-max gap-5 border-b border-gray-3 dark:border-gray-8">
    <a href="#" aria-current="page" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-[current=page]:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-[current=page]:border-emerald-5 aria-[current=page]:text-emerald-4)">All</a>
    <a href="#" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-[current=page]:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-[current=page]:border-emerald-5 aria-[current=page]:text-emerald-4)">To send</a>
    <a href="#" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-[current=page]:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-[current=page]:border-emerald-5 aria-[current=page]:text-emerald-4)">Sent</a>
    <a href="#" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-[current=page]:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-[current=page]:border-emerald-5 aria-[current=page]:text-emerald-4)">Delivered</a>
  </div>
</nav>
```

Every tab has a line of the same width, and only one has a color. So nothing moves when you switch. `overflow-x-auto` lets a finger push the row sideways when it's wider than the phone.

Each tab here is a page of its own, so it needs no script.

## Tabs inside a page {#tabs-inside}

These change only the part under them:

```preview mark="aria-selected:(border-emerald-8 text-emerald-9)"
<div id="teapot" class="max-w-md">
  <div role="tablist" aria-label="Clay teapot" class="flex gap-6 border-b border-gray-3 text-sm font-medium text-gray-7 dark:(border-gray-8 text-gray-4)">
    <button role="tab" aria-selected="true" aria-controls="about" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-selected:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-selected:border-emerald-5 aria-selected:text-emerald-4)" type="button">About</button>
    <button role="tab" aria-selected="false" aria-controls="size" tabindex="-1" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-selected:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-selected:border-emerald-5 aria-selected:text-emerald-4)" type="button">Size</button>
    <button role="tab" aria-selected="false" aria-controls="delivery" tabindex="-1" class="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-selected:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-selected:border-emerald-5 aria-selected:text-emerald-4)" type="button">Delivery</button>
  </div>
  <p id="about" role="tabpanel" class="pt-4 text-gray-8 dark:text-gray-3">A round pot of red clay, for two cups. It gets better with every tea.</p>
  <p id="size" role="tabpanel" hidden class="pt-4 text-gray-8 dark:text-gray-3">14 cm wide, 11 cm tall, and it holds half a liter.</p>
  <p id="delivery" role="tabpanel" hidden class="pt-4 text-gray-8 dark:text-gray-3">Three days in Cambodia, and two weeks anywhere else.</p>
</div>
```

```js tab="JavaScript" title="tabs.js"
const tabs = [...document.querySelectorAll('#teapot [role=tab]')];

function open(tab) {
  for (const each of tabs) {
    const isOpen = each === tab;
    each.setAttribute('aria-selected', String(isOpen));
    each.tabIndex = isOpen ? 0 : -1;
    document.getElementById(each.getAttribute('aria-controls')).hidden = !isOpen;
  }
}

for (const [i, tab] of tabs.entries()) {
  tab.addEventListener('click', () => open(tab));
  // the arrow keys go to the next tab and back
  tab.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = tabs.at((i + step) % tabs.length);
    open(next);
    next.focus();
  });
}
```

```ts tab="TypeScript" title="tabs.ts"
const tabs = [...document.querySelectorAll<HTMLButtonElement>('#teapot [role=tab]')];

function open(tab: HTMLButtonElement) {
  for (const each of tabs) {
    const isOpen = each === tab;
    each.setAttribute('aria-selected', String(isOpen));
    each.tabIndex = isOpen ? 0 : -1;
    document.getElementById(each.getAttribute('aria-controls')!)!.hidden = !isOpen;
  }
}

for (const [i, tab] of tabs.entries()) {
  tab.addEventListener('click', () => open(tab));
  // the arrow keys go to the next tab and back
  tab.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = tabs.at((i + step) % tabs.length)!;
    open(next);
    next.focus();
  });
}
```

```tsx tab="React" title="Tabs.tsx"
import { useId, useRef, useState } from 'react';

export function Tabs({ label, tabs }: { label: string; tabs: { name: string; text: string }[] }) {
  const [open, setOpen] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  // the arrow keys go to the next tab and back
  function move(step: number) {
    const next = (open + step + tabs.length) % tabs.length;
    setOpen(next);
    buttons.current[next]?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') move(1);
          if (event.key === 'ArrowLeft') move(-1);
        }}
        className="flex gap-6 border-b border-gray-3 text-sm font-medium text-gray-7 dark:(border-gray-8 text-gray-4)"
      >
        {tabs.map((tab, i) => (
          <button
            key={tab.name}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            role="tab"
            aria-selected={i === open}
            aria-controls={id}
            tabIndex={i === open ? 0 : -1}
            onClick={() => setOpen(i)}
            className="-mb-px border-b-2 border-transparent py-3 hover:text-gray-12 active:text-gray-12 aria-selected:(border-emerald-8 text-emerald-9) dark:(hover:text-white active:text-white aria-selected:border-emerald-5 aria-selected:text-emerald-4)"
          >
            {tab.name}
          </button>
        ))}
      </div>
      <p id={id} role="tabpanel" className="pt-4 text-gray-8 dark:text-gray-3">
        {tabs[open].text}
      </p>
    </div>
  );
}
```

`aria-selected` says which tab is open, to a screen reader and to [`aria-selected:`](/attribute-variants#aria). `aria-controls` holds the `id` of the part that the tab opens. [Where does a script go?](/plain-html#scripts)

## Where am I? {#breadcrumb}

```preview mark="flex flex-wrap items-center gap-1"
<nav aria-label="You are here">
  <ol class="flex flex-wrap items-center gap-1 text-sm text-gray-7 dark:text-gray-4">
    <li class="flex items-center gap-1"><a href="#" class="py-1 hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Shop</a> <kb-icon name="chevron-right" class="size-4"></kb-icon></li>
    <li class="flex items-center gap-1"><a href="#" class="py-1 hover:text-gray-12 active:text-gray-12 dark:(hover:text-white active:text-white)">Kitchen</a> <kb-icon name="chevron-right" class="size-4"></kb-icon></li>
    <li aria-current="page" class="font-medium text-gray-12 dark:text-white">Teapots</li>
  </ol>
</nav>
```

## Page numbers {#pagination}

```preview mark="hidden sm:flex sm:hidden aria-[current=page]:(bg-emerald-9 text-white)"
<nav aria-label="Pages" class="flex items-center justify-between gap-1 text-sm font-medium text-gray-12 dark:text-white">
  <a href="#" rel="prev" class="flex h-11 items-center gap-1 rounded-lg pr-4 pl-2 ring-1 ring-gray-4 hover:bg-gray-2 active:bg-gray-3 dark:(ring-gray-7 hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="chevron-left" class="size-5"></kb-icon> Previous</a>
  <div class="hidden gap-1 sm:flex">
    <a href="#" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:(bg-emerald-9 text-white) dark:(hover:bg-gray-9 active:bg-gray-8)">1</a>
    <a href="#" aria-current="page" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:(bg-emerald-9 text-white) dark:(hover:bg-gray-9 active:bg-gray-8)">2</a>
    <a href="#" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:(bg-emerald-9 text-white) dark:(hover:bg-gray-9 active:bg-gray-8)">3</a>
    <a href="#" class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 aria-[current=page]:(bg-emerald-9 text-white) dark:(hover:bg-gray-9 active:bg-gray-8)">4</a>
  </div>
  <p class="text-gray-7 sm:hidden dark:text-gray-4">Page 2 of 4</p>
  <a href="#" rel="next" class="flex h-11 items-center gap-1 rounded-lg pr-2 pl-4 ring-1 ring-gray-4 hover:bg-gray-2 active:bg-gray-3 dark:(ring-gray-7 hover:bg-gray-9 active:bg-gray-8)">Next <kb-icon name="chevron-right" class="size-5"></kb-icon></a>
</nav>
```

A row of numbers is hard to hit on a phone. There it says which page you're on, and keeps the two big buttons.

## In a phone app {#react-native}

Going from screen to screen is the job of [Expo Router](https://docs.expo.dev/router/introduction/), which has tabs and headers of its own. A row of tabs inside one screen is yours to make:

```tsx title="Tabs.tsx"
import { Pressable, Text, View } from 'react-native';
import { clsx } from 'kbach-react-native';

export function Tabs({
  names,
  open,
  onOpen,
}: {
  names: string[];
  open: string;
  onOpen: (name: string) => void;
}) {
  return (
    <View className="flex-row rounded-xl bg-gray-2 p-1 dark:bg-gray-10">
      {names.map((name) => (
        <Pressable
          key={name}
          onPress={() => onOpen(name)}
          className={clsx(
            'flex-1 items-center rounded-lg py-3',
            name === open && 'bg-white dark:bg-gray-8',
          )}
        >
          <Text className="font-semibold text-gray-12 dark:text-white">{name}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```
