---
title: Cards
description: A box for things that belong together, with a picture, a price or a button. Copy one, and change what's in it.
---

```preview mark="rounded-2xl bg-white shadow-md ring-1 ring-gray-3 overflow-hidden p-5"
<article class="max-w-sm overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <img src="/examples/river.svg" alt="Two boats on the river at sunset" class="aspect-16/9 w-full object-cover" />
  <div class="p-5">
    <h3 class="text-lg font-semibold text-gray-12 dark:text-white">A weekend in Kampot</h3>
    <p class="mt-1 text-gray-8 dark:text-gray-3">Boats at sunset, a pepper farm, and the night market.</p>
    <p class="mt-4 flex items-center gap-4 text-sm text-gray-7 dark:text-gray-4">
      <span class="flex items-center gap-1.5"><kb-icon name="clock" class="size-4"></kb-icon> Two days</span>
      <span class="flex items-center gap-1.5"><kb-icon name="map-pin" class="size-4"></kb-icon> Four places</span>
    </p>
  </div>
</article>
```

A card is a box with a background, `bg-white`, and round corners, `rounded-2xl`. The thin `ring-1` keeps its edge clear on a white page, where a shadow alone is hard to see.

The padding, `p-5`, isn't on the card but on the text. So the picture reaches the edges, and `overflow-hidden` cuts its corners to the card's shape.

## The picture goes to the side {#picture}

```preview mark="flex flex-col sm:flex-row sm:(aspect-square w-48)"
<article class="flex max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-3 sm:flex-row dark:(bg-gray-10 ring-gray-8)">
  <img src="/examples/noodles.svg" alt="A bowl of noodles with an egg" class="aspect-16/9 w-full object-cover sm:(aspect-square w-48)" />
  <div class="flex flex-1 flex-col p-5">
    <h3 class="text-lg font-semibold text-gray-12 dark:text-white">Beef noodle soup</h3>
    <p class="mt-1 text-gray-8 dark:text-gray-3">Slow broth, a soft egg, and green pepper from the farm.</p>
    <p class="mt-4 flex items-center justify-between font-semibold text-gray-12 sm:mt-auto dark:text-white">$3.50 <span class="text-sm font-normal text-gray-7 dark:text-gray-4">15 minutes</span></p>
  </div>
</article>
```

On top on a phone, and at the left from 640px. `object-cover` fills each shape without squashing the picture. In `alt`, say in a few words what's on it.

## The whole card is a link {#link}

```preview mark="group transition hover:(-translate-y-1 shadow-lg) active:scale-[0.99]"
<a href="#" class="group flex max-w-sm items-center gap-4 rounded-2xl bg-white p-5 shadow-md ring-1 ring-gray-3 transition hover:(-translate-y-1 shadow-lg) focus-visible:(outline-2 outline-offset-2 outline-indigo-6) active:scale-[0.99] dark:(bg-gray-10 ring-gray-8)">
  <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-amber-2 text-amber-9 dark:(bg-amber-11 text-amber-3)"><kb-icon name="chef-hat" class="size-6"></kb-icon></span>
  <span class="flex-1">
    <span class="block font-semibold text-gray-12 dark:text-white">Cooking class</span>
    <span class="mt-0.5 block text-sm text-gray-8 dark:text-gray-3">Saturday at nine. Four places left.</span>
  </span>
  <kb-icon name="chevron-right" class="size-5 text-gray-7 transition group-hover:translate-x-1 group-active:translate-x-1 dark:text-gray-4"></kb-icon>
</a>
```

It rises a little under the pointer, and the arrow moves, so people see that they can click it. On a phone, `active:scale-[0.99]` answers the finger.

## Something to buy {#product}

```preview
<div class="max-w-xs rounded-2xl bg-white p-4 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <div class="relative">
    <img src="/examples/teapot.svg" alt="A round clay teapot" class="aspect-square w-full rounded-xl object-cover" />
    <span class="absolute top-3 left-3 rounded-full bg-rose-7 px-2.5 py-1 text-xs font-semibold text-white">-20%</span>
  </div>
  <h3 class="mt-4 font-semibold text-gray-12 dark:text-white">Clay teapot</h3>
  <div class="mt-3 flex items-center justify-between">
    <p class="text-lg font-bold text-gray-12 dark:text-white">$24 <span class="text-sm font-normal text-gray-7 line-through dark:text-gray-4">$30</span></p>
    <button class="rounded-lg bg-indigo-7 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Add</button>
  </div>
</div>
```

The badge sits on the picture with [`absolute`](/positioning). Its parent has `relative`, so the corner is the picture's and not the page's.

## Numbers {#stat}

```preview mark="grid grid-cols-2 md:(grid-cols-4 gap-4) tabular-nums"
<div class="grid grid-cols-2 gap-3 text-gray-12 md:(grid-cols-4 gap-4) dark:text-white">
  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-3 md:p-5 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Sales today</p>
    <p class="mt-2 text-2xl font-bold tracking-tight tabular-nums">$1,284</p>
    <p class="mt-1 flex items-center gap-1 text-sm font-medium text-emerald-8 dark:text-emerald-4"><kb-icon name="arrow-up" class="size-4"></kb-icon> 12% more</p>
  </div>
  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-3 md:p-5 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Orders</p>
    <p class="mt-2 text-2xl font-bold tracking-tight tabular-nums">128</p>
    <p class="mt-1 flex items-center gap-1 text-sm font-medium text-emerald-8 dark:text-emerald-4"><kb-icon name="arrow-up" class="size-4"></kb-icon> 9 more</p>
  </div>
  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-3 md:p-5 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Visitors</p>
    <p class="mt-2 text-2xl font-bold tracking-tight tabular-nums">2,410</p>
    <p class="mt-1 flex items-center gap-1 text-sm font-medium text-rose-8 dark:text-rose-4"><kb-icon name="arrow-down" class="size-4"></kb-icon> 4% fewer</p>
  </div>
  <div class="rounded-2xl bg-white p-4 ring-1 ring-gray-3 md:p-5 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Returns</p>
    <p class="mt-2 text-2xl font-bold tracking-tight tabular-nums">3</p>
    <p class="mt-1 text-sm font-medium text-gray-7 dark:text-gray-4">As yesterday</p>
  </div>
</div>
```

Two and two on a phone, four in a row from 768px. Say it in words too, "more" or "fewer": some people can't tell green and red apart.

## Many cards {#grid}

```preview mark="grid sm:grid-cols-2 lg:grid-cols-3"
<div class="grid gap-5 text-gray-12 sm:grid-cols-2 lg:grid-cols-3 dark:text-white">
  <article class="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <img src="/examples/river.svg" alt="Two boats on the river at sunset" class="aspect-16/9 w-full object-cover" />
    <div class="p-4"><h3 class="font-semibold">Sunset by boat</h3><p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Every evening at five</p></div>
  </article>
  <article class="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <img src="/examples/farm.svg" alt="Rows of pepper vines below green hills" class="aspect-16/9 w-full object-cover" />
    <div class="p-4"><h3 class="font-semibold">A walk in the pepper</h3><p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Tuesday and Friday</p></div>
  </article>
  <article class="overflow-hidden rounded-2xl bg-white ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <img src="/examples/noodles.svg" alt="A bowl of noodles with an egg" class="aspect-16/9 w-full object-cover" />
    <div class="p-4"><h3 class="font-semibold">Eat like a local</h3><p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Three stops, all good</p></div>
  </article>
</div>
```

One, two, then three in a row. If you only want "as many as fit", [`grid-cols-fit-64`](/grid#fit) does it without a variant.

## In a phone app {#react-native}

```tsx title="PlaceCard.tsx"
import { Image, Pressable, Text, View } from 'react-native';

export function PlaceCard({ photo, name, text, onPress }: { photo: string; name: string; text: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} className="rounded-2xl bg-white shadow-md active:opacity-80 dark:bg-gray-10">
      <Image source={{ uri: photo }} className="h-40 w-full rounded-t-2xl object-cover" />
      <View className="gap-1 p-5">
        <Text className="text-lg font-semibold text-gray-12 dark:text-white">{name}</Text>
        <Text className="text-gray-8 dark:text-gray-3">{text}</Text>
      </View>
    </Pressable>
  );
}
```

The corners are on the picture, not cut with `overflow-hidden`: on an iPhone that would cut the shadow off too.
