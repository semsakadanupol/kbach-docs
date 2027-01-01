---
title: Cards
description: A box for things that belong together, with a picture, a price or a button. Copy one, and change what's in it.
---

```preview mark="rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3"
<div class="max-w-sm rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <h3 class="text-lg font-semibold text-gray-12 dark:text-white">Morning market</h3>
  <p class="mt-2 text-gray-8 dark:text-gray-3">Fruit, fish and flowers by the river, every day from five.</p>
  <a href="#" class="mt-4 inline-block font-semibold text-indigo-7 hover:underline active:text-indigo-9 dark:text-indigo-4">How to get there</a>
</div>
```

A card is a box with a background, `bg-white`, round corners, `rounded-2xl`, and room inside, `p-6`. The thin `ring-1` keeps its edge clear on a white page, where a shadow alone is hard to see.

## With a picture {#picture}

```preview mark="overflow-hidden h-40 p-5"
<article class="max-w-xs overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <div class="h-40 bg-linear-to-br from-amber-4 to-rose-6"></div>
  <div class="p-5">
    <h3 class="font-semibold text-gray-12 dark:text-white">A weekend in Kampot</h3>
    <p class="mt-1 text-sm text-gray-7 dark:text-gray-4">Two days, four places</p>
  </div>
</article>
```

The colored box stands for your picture. Put this in its place, with a few words in `alt` that say what's on it:

```html
<img src="/kampot.jpg" alt="Boats on the river" class="h-40 w-full object-cover" />
```

The padding isn't on the card, but on the text. So the picture reaches the edges, and `overflow-hidden` cuts its corners to the card's shape. `object-cover` fills the box without squashing the picture.

## The whole card is a link {#link}

```preview mark="block transition hover:(-translate-y-1 shadow-lg) active:scale-[0.99]"
<a href="#link" class="block max-w-sm rounded-2xl bg-white p-6 shadow-md ring-1 ring-gray-3 transition hover:(-translate-y-1 shadow-lg) focus-visible:(outline-2 outline-offset-2 outline-indigo-6) active:scale-[0.99] dark:(bg-gray-10 ring-gray-8)">
  <h3 class="font-semibold text-gray-12 dark:text-white">Cooking class</h3>
  <p class="mt-1 text-sm text-gray-8 dark:text-gray-3">Saturday at nine. Four places left.</p>
</a>
```

It rises a little under the pointer, so people see that they can click it. `block` is needed: a link is part of a line of text, until you say otherwise.

## Something to buy {#product}

```preview
<div class="max-w-xs rounded-2xl bg-white p-4 shadow-md ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
  <div class="relative">
    <div class="aspect-square rounded-xl bg-linear-to-br from-sky-4 to-indigo-6"></div>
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

## A number {#stat}

```preview mark="grid gap-4 sm:grid-cols-3 text-3xl font-bold tabular-nums"
<div class="grid gap-4 sm:grid-cols-3">
  <div class="rounded-2xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Orders</p>
    <p class="mt-1 text-3xl font-bold text-gray-12 tabular-nums dark:text-white">128</p>
    <p class="mt-1 text-sm font-medium text-emerald-8 dark:text-emerald-4">12 more than yesterday</p>
  </div>
  <div class="rounded-2xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Visitors</p>
    <p class="mt-1 text-3xl font-bold text-gray-12 tabular-nums dark:text-white">2,410</p>
    <p class="mt-1 text-sm font-medium text-emerald-8 dark:text-emerald-4">8% more</p>
  </div>
  <div class="rounded-2xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <p class="text-sm text-gray-7 dark:text-gray-4">Returns</p>
    <p class="mt-1 text-3xl font-bold text-gray-12 tabular-nums dark:text-white">3</p>
    <p class="mt-1 text-sm font-medium text-rose-8 dark:text-rose-4">2 more</p>
  </div>
</div>
```

Say it in words, "more" or "less", and not only with green and red. Some people can't tell these two apart.

## Many cards {#grid}

```preview mark="grid gap-4 grid-cols-fit-40"
<div class="grid grid-cols-fit-40 gap-4 text-sm font-medium text-gray-12 dark:text-white">
  <div class="rounded-xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">Rice</div>
  <div class="rounded-xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">Soup</div>
  <div class="rounded-xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">Noodles</div>
  <div class="rounded-xl bg-white p-5 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">Dessert</div>
</div>
```

[`grid-cols-fit-40`](/grid#fit) makes as many columns as fit, each at least 160px wide. You don't need a variant for the phone.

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
