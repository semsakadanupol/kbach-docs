---
title: Page sections
description: The big blocks of a website, like the first screen, a list of features, prices and the footer.
---

```preview
<section class="rounded-2xl bg-indigo-1 px-6 py-14 text-center dark:bg-indigo-12">
  <h2 class="mx-auto max-w-lg text-3xl font-bold tracking-tight text-balance text-gray-12 sm:text-5xl dark:text-white">Pepper, straight from the farm</h2>
  <p class="mx-auto mt-4 max-w-md text-lg text-pretty text-gray-8 dark:text-gray-3">Grown in Kampot, picked by hand, and at your door in three days.</p>
  <div class="mt-8 flex flex-wrap justify-center gap-3 font-semibold">
    <a href="#" class="rounded-lg bg-indigo-7 px-6 py-3 text-white hover:bg-indigo-8 active:bg-indigo-9">Order now</a>
    <a href="#" class="rounded-lg px-6 py-3 text-gray-12 hover:bg-indigo-2 active:bg-indigo-3 dark:(text-white hover:bg-indigo-11 active:bg-indigo-10)">Meet the farmers</a>
  </div>
</section>
```

A page is a stack of sections. This one comes first: what it is, why it's good, and one thing to do.

- `mx-auto max-w-md` keeps the text narrow, and in the middle.
- `text-balance` makes the lines of a headline about the same length.
- `py-14` gives it room. Big sections need more than you think.

## The frame of every section {#frame}

```html
<section class="px-6 py-16 sm:py-24">
  <div class="mx-auto max-w-5xl">
    …
  </div>
</section>
```

`px-6` keeps the text off the edge of a phone. `max-w-5xl` stops it from getting too wide on a big screen, and `mx-auto` puts it in the middle. Use the same two lines for each section, and everything lines up.

## Features {#features}

```preview mark="grid gap-8 sm:grid-cols-3"
<section class="grid gap-8 text-gray-12 sm:grid-cols-3 dark:text-white">
  <div>
    <div class="grid size-11 place-items-center rounded-xl bg-indigo-2 text-indigo-8 dark:(bg-indigo-10 text-indigo-3)"><kb-icon name="truck" class="size-6"></kb-icon></div>
    <h3 class="mt-4 font-semibold">In three days</h3>
    <p class="mt-1 text-gray-8 dark:text-gray-3">We send it the day you order.</p>
  </div>
  <div>
    <div class="grid size-11 place-items-center rounded-xl bg-indigo-2 text-indigo-8 dark:(bg-indigo-10 text-indigo-3)"><kb-icon name="leaf" class="size-6"></kb-icon></div>
    <h3 class="mt-4 font-semibold">Nothing added</h3>
    <p class="mt-1 text-gray-8 dark:text-gray-3">Only pepper, sun and water.</p>
  </div>
  <div>
    <div class="grid size-11 place-items-center rounded-xl bg-indigo-2 text-indigo-8 dark:(bg-indigo-10 text-indigo-3)"><kb-icon name="heart" class="size-6"></kb-icon></div>
    <h3 class="mt-4 font-semibold">Fair to farmers</h3>
    <p class="mt-1 text-gray-8 dark:text-gray-3">Half the price goes to them.</p>
  </div>
</section>
```

## Text beside a picture {#split}

```preview mark="grid items-center gap-8 md:grid-cols-2"
<section class="grid items-center gap-8 md:grid-cols-2">
  <div class="aspect-video rounded-2xl bg-linear-to-br from-emerald-5 to-sky-7"></div>
  <div>
    <h3 class="text-2xl font-bold tracking-tight text-gray-12 dark:text-white">A farm by the hills</h3>
    <p class="mt-3 leading-relaxed text-gray-8 dark:text-gray-3">Three families grow pepper here, on the same red earth as their grandparents.</p>
  </div>
</section>
```

Put an `<img class="aspect-video w-full rounded-2xl object-cover">` where the colored box is.

## Prices {#prices}

```preview mark="grid gap-4 sm:grid-cols-2 ring-2 ring-indigo-6"
<section class="mx-auto grid max-w-2xl gap-4 text-gray-12 sm:grid-cols-2 dark:text-white">
  <div class="rounded-2xl bg-white p-6 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <h3 class="font-semibold">Small</h3>
    <p class="mt-2"><span class="text-4xl font-bold tracking-tight">$8</span> <span class="text-gray-7 dark:text-gray-4">100 g</span></p>
    <ul class="mt-5 space-y-2 text-sm">
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-7"></kb-icon> Black pepper</li>
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-7"></kb-icon> Paper bag</li>
    </ul>
    <button class="mt-6 w-full rounded-lg border border-gray-4 py-2.5 text-center font-semibold hover:bg-gray-2 active:bg-gray-3 dark:(border-gray-7 hover:bg-gray-9 active:bg-gray-8)" type="button">Choose</button>
  </div>
  <div class="rounded-2xl bg-white p-6 ring-2 ring-indigo-6 dark:bg-gray-10">
    <div class="flex items-center justify-between"><h3 class="font-semibold">Family</h3><span class="rounded-full bg-indigo-2 px-3 py-1 text-xs font-semibold text-indigo-8 dark:(bg-indigo-10 text-indigo-2)">Most chosen</span></div>
    <p class="mt-2"><span class="text-4xl font-bold tracking-tight">$20</span> <span class="text-gray-7 dark:text-gray-4">300 g</span></p>
    <ul class="mt-5 space-y-2 text-sm">
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-7"></kb-icon> Black, red and white</li>
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-7"></kb-icon> Glass jars</li>
    </ul>
    <button class="mt-6 w-full rounded-lg bg-indigo-7 py-2.5 text-center font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Choose</button>
  </div>
</section>
```

The one you recommend has a thicker ring and a filled button. Everything else is the same, so it's easy to compare.

## What people say {#quote}

```preview mark="text-xl leading-relaxed m-0"
<figure class="m-0 mx-auto max-w-lg text-center">
  <blockquote class="m-0 text-xl leading-relaxed text-pretty text-gray-12 dark:text-white">“I put it on everything now. Even on mango.”</blockquote>
  <figcaption class="mt-4 text-sm text-gray-7 dark:text-gray-4">Dara, cook in Kep</figcaption>
</figure>
```

Use the words of a real person, and ask them first. `m-0` takes away the space that a browser puts around `<figure>` and `<blockquote>`.

## The footer {#footer}

```preview mark="grid grid-cols-2 gap-8 sm:grid-cols-4"
<footer class="rounded-2xl bg-gray-12 p-8 text-sm text-gray-4">
  <div class="grid grid-cols-2 gap-8 sm:grid-cols-4">
    <div class="col-span-2">
      <p class="text-lg font-bold text-white">Kampot Pepper</p>
      <p class="mt-2 max-w-60">From three farms by the hills.</p>
    </div>
    <nav aria-label="Shop" class="flex flex-col items-start gap-3">
      <p class="font-semibold text-white">Shop</p>
      <a href="#footer" class="hover:text-white active:text-white">Pepper</a>
      <a href="#footer" class="hover:text-white active:text-white">Gifts</a>
    </nav>
    <nav aria-label="Help" class="flex flex-col items-start gap-3">
      <p class="font-semibold text-white">Help</p>
      <a href="#footer" class="hover:text-white active:text-white">Delivery</a>
      <a href="#footer" class="hover:text-white active:text-white">Contact</a>
    </nav>
  </div>
  <p class="mt-10 border-t border-gray-9 pt-6">© Kampot Pepper</p>
</footer>
```

## See whole pages {#whole-pages}

The [playground](/playground) has three finished designs, each in HTML, React and React Native: a studio's website, a finance dashboard and a music player. Open one, look at the code, and change it.

## In a phone app {#react-native}

An app has screens, not sections. A screen is a column that scrolls:

```tsx title="HomeScreen.tsx"
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-12">
      <ScrollView contentContainerStyle={{ padding: 24, gap: 24 }}>
        <View className="gap-3">
          <Text className="text-3xl font-bold text-gray-12 dark:text-white">Pepper, straight from the farm</Text>
          <Text className="text-lg text-gray-8 dark:text-gray-3">At your door in three days.</Text>
        </View>
        <Pressable className="items-center rounded-xl bg-indigo-7 py-4 active:bg-indigo-9">
          <Text className="text-base font-semibold text-white">Order now</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
```
