---
title: Quick start
description: Build this card in six small steps. It takes about ten minutes, and it teaches you nearly every idea in Kbach.
---

```preview
<div class="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-10">
  <div class="flex flex-col items-center gap-4 text-center sm:(flex-row text-left)">
    <div class="grid size-16 shrink-0 place-items-center rounded-full bg-sky-8 text-2xl font-bold text-white">S</div>
    <div class="flex-1">
      <p class="text-lg font-semibold text-gray-12 dark:text-white">Sokha Chan</p>
      <p class="text-gray-8 dark:text-gray-3">Baker in Kampot</p>
    </div>
    <button class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white transition hover:bg-indigo-8" type="button">Follow</button>
  </div>
</div>
```

Do it in the [Playground](/playground), or in your project if Kbach is [installed](/installation). The code is HTML. In React, write `className` for `class`.

## 1. Start with the content {#start-with-plain-content}

```preview
<div>
  <div>S</div>
  <div>
    <p>Sokha Chan</p>
    <p>Baker in Kampot</p>
  </div>
  <button type="button">Follow</button>
</div>
```

No classes, so no style. [Kbach's reset](/reset) even takes the browser's own look off the button, so you start with nothing in the way.

## 2. Make it a card {#make-it-a-card}

```preview mark="max-w-md rounded-2xl bg-white p-6 shadow-lg"
<div class="max-w-md rounded-2xl bg-white p-6 text-gray-12 shadow-lg">
  <div>S</div>
  <div>
    <p>Sokha Chan</p>
    <p>Baker in Kampot</p>
  </div>
  <button type="button">Follow</button>
</div>
```

`p-6` is **padding**, the space inside. The number counts in steps of 4 pixels, so 6 is 24px. It's the same everywhere in Kbach: `gap-4` is 16px, and `size-16` is 64px.

## 3. Put things side by side {#put-things-in-a-row}

```preview mark="flex items-center gap-4 flex-1"
<div class="max-w-md rounded-2xl bg-white p-6 text-gray-12 shadow-lg">
  <div class="flex items-center gap-4">
    <div>S</div>
    <div class="flex-1">
      <p>Sokha Chan</p>
      <p>Baker in Kampot</p>
    </div>
    <button type="button">Follow</button>
  </div>
</div>
```

`flex` makes a row. `items-center` lines things up through the middle, and `gap-4` puts space between them. `flex-1` says "take the room that's left", so the button goes to the end.

## 4. Text and color {#style-the-text-and-the-avatar}

```preview mark="size-16 rounded-full bg-sky-8 text-lg font-semibold text-gray-8 bg-indigo-7"
<div class="max-w-md rounded-2xl bg-white p-6 shadow-lg">
  <div class="flex items-center gap-4">
    <div class="grid size-16 shrink-0 place-items-center rounded-full bg-sky-8 text-2xl font-bold text-white">S</div>
    <div class="flex-1">
      <p class="text-lg font-semibold text-gray-12">Sokha Chan</p>
      <p class="text-gray-8">Baker in Kampot</p>
    </div>
    <button class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white" type="button">Follow</button>
  </div>
</div>
```

A color is a name and a number, from `1`, the lightest, to `12`, the darkest. The big name and the softer line under it show what to read first.

## 5. Answer the pointer {#make-the-button-respond}

```preview mark="transition hover:bg-indigo-8"
<button class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white transition hover:bg-indigo-8" type="button">Follow</button>
```

`hover:` in front of a class means "only while the pointer is on it". A word like this is a [variant](/variants).

## 6. Phones, and dark mode {#fit-small-screens}

```preview mark="flex-col sm:(flex-row text-left) dark:bg-gray-10 dark:text-white dark:text-gray-3"
<div class="max-w-md rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-10">
  <div class="flex flex-col items-center gap-4 text-center sm:(flex-row text-left)">
    <div class="grid size-16 shrink-0 place-items-center rounded-full bg-sky-8 text-2xl font-bold text-white">S</div>
    <div class="flex-1">
      <p class="text-lg font-semibold text-gray-12 dark:text-white">Sokha Chan</p>
      <p class="text-gray-8 dark:text-gray-3">Baker in Kampot</p>
    </div>
    <button class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white transition hover:bg-indigo-8" type="button">Follow</button>
  </div>
</div>
```

`flex-col` stacks everything, which is right for a phone. `sm:` means "from 640px up", and there it's a row again. Choose **Phone** above it to see it. [Responsive design](/responsive-design) has the rest.

`dark:` is for dark mode. Switch the theme at the top of this page.

**That's the card.** What now?

- [Utility classes](/utility-classes) shows how the names are made, so you can guess them.
- [Layout in pictures](/layout) has the few ideas behind almost every screen.
- [Ready-made parts](/buttons) has more to copy and change.

## The same card in a phone app {#on-react-native-and-in-plain-html}

```tsx title="ProfileCard.tsx"
import { Pressable, Text, View } from 'react-native';

export function ProfileCard() {
  return (
    <View className="flex-row items-center gap-4 rounded-2xl bg-white p-6 shadow-lg dark:bg-gray-10">
      <View className="size-16 items-center justify-center rounded-full bg-sky-8">
        <Text className="text-2xl font-bold text-white">S</Text>
      </View>
      <View className="flex-1">
        <Text className="text-lg font-semibold text-gray-12 dark:text-white">Sokha Chan</Text>
        <Text className="text-gray-8 dark:text-gray-3">Baker in Kampot</Text>
      </View>
      <Pressable className="rounded-lg bg-indigo-7 px-4 py-2 active:bg-indigo-8">
        <Text className="font-semibold text-white">Follow</Text>
      </Pressable>
    </View>
  );
}
```

[React Native](/react-native) explains what's different.
