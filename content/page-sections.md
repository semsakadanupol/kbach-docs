---
title: Page sections
description: The big blocks of a website, like the first screen, a list of features, prices and the footer.
---

```preview mark="grid md:(grid-cols-2 gap-10 p-10) flex-col sm:flex-row"
<section class="grid items-center gap-8 rounded-2xl bg-emerald-1 p-6 md:(grid-cols-2 gap-10 p-10) lg:p-12 dark:bg-emerald-12">
  <div>
    <h2 class="font-serif text-4xl leading-tight font-semibold tracking-tight text-balance text-gray-12 lg:text-5xl dark:text-white">Pepper, straight from the farm</h2>
    <p class="mt-4 text-lg text-pretty text-gray-8 dark:text-gray-3">Grown in Kampot, picked by hand, and at your door in three days.</p>
    <div class="mt-7 flex flex-col gap-3 text-center font-semibold sm:flex-row">
      <a href="#" class="rounded-lg bg-emerald-9 px-6 py-3 text-white hover:bg-emerald-10 active:bg-emerald-11 dark:(bg-emerald-8 hover:bg-emerald-9)">Order now</a>
      <a href="#" class="rounded-lg px-6 py-3 text-gray-12 ring-1 ring-emerald-9/30 hover:bg-emerald-2 active:bg-emerald-3 dark:(text-white ring-white/20 hover:bg-emerald-11 active:bg-emerald-10)">Meet the farmers</a>
    </div>
    <div class="mt-8 flex items-center gap-3 text-sm text-gray-8 dark:text-gray-3">
      <div class="flex -space-x-2">
        <img src="/examples/dara.svg" alt="" class="size-9 rounded-full ring-2 ring-white dark:ring-emerald-12" />
        <img src="/examples/sokha.svg" alt="" class="size-9 rounded-full ring-2 ring-white dark:ring-emerald-12" />
        <img src="/examples/vanna.svg" alt="" class="size-9 rounded-full ring-2 ring-white dark:ring-emerald-12" />
      </div>
      <p>In 312 kitchens this month</p>
    </div>
  </div>
  <img src="/examples/farm.svg" alt="Rows of pepper vines below green hills" class="aspect-4/3 w-full rounded-2xl object-cover" />
</section>
```

Choose **Phone** above it. The picture goes under the text, and each button is as wide as the screen, easy to reach with a thumb.

- `grid` is one column. `md:grid-cols-2` puts the picture beside the text from 768px.
- `flex-col sm:flex-row` stacks the buttons, and puts them in a row when there's room.
- `text-balance` makes the lines of a headline about the same length.

The pictures on these pages are drawings that belong to the docs. Put your own in their place, and your page's address where it says `#`.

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

```preview mark="sm:grid-cols-2 lg:grid-cols-3 flex lg:block"
<section class="text-gray-12 dark:text-white">
  <h2 class="max-w-md font-serif text-3xl font-semibold tracking-tight text-balance">Why cooks come back for it</h2>
  <div class="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
    <div class="flex gap-4 lg:block">
      <div class="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-2 text-emerald-9 dark:(bg-emerald-11 text-emerald-3)"><kb-icon name="truck" class="size-6"></kb-icon></div>
      <div class="lg:mt-4">
        <h3 class="font-semibold">At your door in three days</h3>
        <p class="mt-1 text-gray-8 dark:text-gray-3">Order before noon, and it leaves the farm the same day.</p>
      </div>
    </div>
    <div class="flex gap-4 lg:block">
      <div class="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-2 text-emerald-9 dark:(bg-emerald-11 text-emerald-3)"><kb-icon name="leaf" class="size-6"></kb-icon></div>
      <div class="lg:mt-4">
        <h3 class="font-semibold">Nothing added</h3>
        <p class="mt-1 text-gray-8 dark:text-gray-3">Pepper, sun and water. It's dried on mats, not in a machine.</p>
      </div>
    </div>
    <div class="flex gap-4 lg:block">
      <div class="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-2 text-emerald-9 dark:(bg-emerald-11 text-emerald-3)"><kb-icon name="heart" class="size-6"></kb-icon></div>
      <div class="lg:mt-4">
        <h3 class="font-semibold">Fair to farmers</h3>
        <p class="mt-1 text-gray-8 dark:text-gray-3">Half of what you pay goes to the family that grew it.</p>
      </div>
    </div>
  </div>
</section>
```

One column on a phone, two on a tablet, three on a desktop. The icon changes its place too: `flex` puts it beside the text, and `lg:block` puts it above.

## Text beside a picture {#split}

```preview mark="grid md:grid-cols-2 md:order-last"
<section class="grid items-center gap-8 md:grid-cols-2 lg:gap-14">
  <img src="/examples/river.svg" alt="Two boats on the river at sunset" class="aspect-4/3 w-full rounded-2xl object-cover md:order-last" />
  <div class="text-gray-12 dark:text-white">
    <h2 class="font-serif text-3xl font-semibold tracking-tight text-balance">Three families, one river</h2>
    <p class="mt-4 leading-relaxed text-pretty text-gray-8 dark:text-gray-3">The Chan, Sok and Meas families have farmed this bank since 1962. The red earth and the sea wind give the pepper its taste.</p>
    <a href="#" class="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-9 hover:underline active:text-emerald-10 dark:text-emerald-4">Read their story <kb-icon name="arrow-right" class="size-5"></kb-icon></a>
  </div>
</section>
```

In the code the picture comes first, so it's on top on a phone. `md:order-last` moves it to the right when they're side by side.

## Prices {#prices}

```preview mark="sm:grid-cols-2 ring-2 ring-emerald-8"
<section class="mx-auto grid max-w-2xl gap-5 text-gray-12 sm:grid-cols-2 dark:text-white">
  <div class="flex flex-col rounded-2xl bg-white p-6 ring-1 ring-gray-3 dark:(bg-gray-10 ring-gray-8)">
    <h3 class="font-semibold">Small</h3>
    <p class="mt-1 text-sm text-gray-8 dark:text-gray-3">To try it, or for one cook.</p>
    <p class="mt-5"><span class="text-4xl font-bold tracking-tight">$8</span> <span class="text-gray-7 dark:text-gray-4">for 100 g</span></p>
    <ul class="mt-5 mb-7 space-y-2.5 text-sm">
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-8 dark:text-emerald-5"></kb-icon> Black pepper</li>
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-8 dark:text-emerald-5"></kb-icon> Paper bag</li>
    </ul>
    <button class="mt-auto h-11 w-full rounded-lg text-center font-semibold ring-1 ring-gray-4 hover:bg-gray-2 active:bg-gray-3 dark:(ring-gray-7 hover:bg-gray-9 active:bg-gray-8)" type="button">Choose small</button>
  </div>
  <div class="flex flex-col rounded-2xl bg-white p-6 shadow-lg ring-2 ring-emerald-8 dark:(bg-gray-10 ring-emerald-6)">
    <div class="flex items-center justify-between gap-3"><h3 class="font-semibold">Family</h3><span class="rounded-full bg-emerald-2 px-3 py-1 text-xs font-semibold text-emerald-10 dark:(bg-emerald-11 text-emerald-3)">Most chosen</span></div>
    <p class="mt-1 text-sm text-gray-8 dark:text-gray-3">All three colors, for a year of cooking.</p>
    <p class="mt-5"><span class="text-4xl font-bold tracking-tight">$20</span> <span class="text-gray-7 dark:text-gray-4">for 300 g</span></p>
    <ul class="mt-5 mb-7 space-y-2.5 text-sm">
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-8 dark:text-emerald-5"></kb-icon> Black, red and white</li>
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-8 dark:text-emerald-5"></kb-icon> Glass jars</li>
      <li class="flex items-center gap-2"><kb-icon name="check" class="size-5 text-emerald-8 dark:text-emerald-5"></kb-icon> Free delivery</li>
    </ul>
    <button class="mt-auto h-11 w-full rounded-lg bg-emerald-9 text-center font-semibold text-white hover:bg-emerald-10 active:bg-emerald-11 dark:(bg-emerald-8 hover:bg-emerald-9)" type="button">Choose family</button>
  </div>
</section>
```

The one you recommend has a thicker ring and a filled button. `flex flex-col` and `mt-auto` keep both buttons at the bottom, also when one list is shorter.

## What people say {#quote}

```preview mark="flex-col sm:(flex-row gap-8 p-8 text-left) m-0"
<figure class="m-0 flex flex-col items-center gap-6 rounded-2xl bg-white p-6 text-center ring-1 ring-gray-3 sm:(flex-row gap-8 p-8 text-left) dark:(bg-gray-10 ring-gray-8)">
  <img src="/examples/sokha.svg" alt="" class="size-24 shrink-0 rounded-full" />
  <div>
    <blockquote class="m-0 font-serif text-2xl leading-snug text-pretty text-gray-12 dark:text-white">“I put it on everything now. Even on mango.”</blockquote>
    <figcaption class="mt-4 text-sm text-gray-7 dark:text-gray-4"><strong class="text-gray-12 dark:text-white">Sokha</strong>, cook in Kep</figcaption>
  </div>
</figure>
```

Use the words of a real person, and ask them first. `m-0` takes away the space that a browser puts around `<figure>` and `<blockquote>`.

## One last ask {#ask}

Near the end of a page, say once more what to do:

```preview mark="flex-col md:(flex-row items-center justify-between p-10)"
<section class="flex flex-col gap-6 rounded-2xl bg-emerald-10 p-6 text-white md:(flex-row items-center justify-between p-10)">
  <div>
    <h2 class="font-serif text-3xl font-semibold tracking-tight text-balance">The new harvest is here in March</h2>
    <p class="mt-2 text-emerald-2">We write once, on the day it's ready.</p>
  </div>
  <form class="flex w-full flex-col gap-3 sm:flex-row md:max-w-sm">
    <label class="flex-1">
      <span class="sr-only">Your email</span>
      <input type="email" autocomplete="email" placeholder="you@example.com" class="h-11 w-full rounded-lg bg-white px-3 text-gray-12 placeholder:text-gray-7 focus:(outline-2 outline-offset-2 outline-white)" />
    </label>
    <button class="h-11 rounded-lg bg-emerald-12 px-5 text-center font-semibold hover:bg-emerald-11 active:bg-black">Tell me</button>
  </form>
</section>
```

## The footer {#footer}

```preview mark="grid-cols-2 md:grid-cols-4 col-span-2 flex-col-reverse sm:(flex-row items-center justify-between)"
<footer class="rounded-2xl bg-gray-12 p-6 text-sm text-gray-4 md:p-10">
  <div class="grid grid-cols-2 gap-8 md:grid-cols-4">
    <div class="col-span-2">
      <p class="flex items-center gap-2 text-lg font-bold text-white"><kb-icon name="leaf" class="size-6 text-emerald-5"></kb-icon> Kampot Pepper</p>
      <p class="mt-3 max-w-60 leading-relaxed">From three farms by the river. Open every day, seven to five.</p>
    </div>
    <nav aria-label="Shop" class="flex flex-col items-start">
      <p class="mb-1 font-semibold text-white">Shop</p>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Pepper</a>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Gifts</a>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Recipes</a>
    </nav>
    <nav aria-label="Help" class="flex flex-col items-start">
      <p class="mb-1 font-semibold text-white">Help</p>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Delivery</a>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Returns</a>
      <a href="#" class="py-1.5 hover:text-white active:text-white">Contact</a>
    </nav>
  </div>
  <div class="mt-10 flex flex-col-reverse gap-4 border-t border-gray-9 pt-6 sm:(flex-row items-center justify-between)">
    <p>© Kampot Pepper</p>
    <div class="flex gap-5">
      <a href="#" class="hover:text-white active:text-white">Privacy</a>
      <a href="#" class="hover:text-white active:text-white">Terms</a>
    </div>
  </div>
</footer>
```

On a phone the name takes the whole first row, and the two lists share the next one.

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
