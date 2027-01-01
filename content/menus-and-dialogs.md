---
title: Menus and dialogs
description: Things that open over the page, like a menu, a question and a drawer. The browser does most of the work, with almost no JavaScript.
---

```preview mark="anchor/part-menu anchored/part-menu anchor-bottom-start mt-2"
<div class="flex justify-center py-4">
  <button popovertarget="part-menu" class="anchor/part-menu inline-flex items-center gap-2 rounded-lg border border-gray-4 bg-white px-4 py-2 font-semibold text-gray-12 hover:bg-gray-2 active:bg-gray-3 dark:(border-gray-8 bg-gray-10 text-white hover:bg-gray-9 active:bg-gray-8)">
    Options
    <kb-icon name="chevron-down" class="size-4"></kb-icon>
  </button>
  <div id="part-menu" popover class="anchored/part-menu anchor-bottom-start mt-2 w-48 rounded-xl border border-gray-3 bg-white p-1 text-sm text-gray-12 shadow-lg dark:(border-gray-8 bg-gray-10 text-white)">
    <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="edit" class="size-4"></kb-icon> Rename</button>
    <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="copy" class="size-4"></kb-icon> Copy</button>
    <button class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-8 hover:bg-red-1 active:bg-red-2 dark:(text-red-4 hover:bg-red-11 active:bg-red-10)"><kb-icon name="trash" class="size-4"></kb-icon> Delete</button>
  </div>
</div>
```

Click it. The menu opens beside its button, and closes when you press Esc or click somewhere else. All of that is the browser's own:

1. `popover` on the menu hides it until it's opened. Its `id` is its name.
2. `popovertarget` on the button says which one to open.
3. `anchor/part-menu` and `anchored/part-menu` keep the two together. [Anchored popups](/anchored-popups) explains it.

## Which one do I need? {#which}

| You want… | Use |
| :-- | :-- |
| A short list of actions | A menu, as above |
| An answer before anything else can happen | [A dialog](#dialog) |
| A lot of links or filters, on a phone | [A drawer](#drawer) |
| A part that opens in the page | [`<details>`](#accordion) |
| A word of help on a button | [A tooltip](/anchored-popups#putting-it-together) |

## A dialog {#dialog}

A dialog covers the page, and waits for an answer:

```preview mark="m-auto max-w-sm rounded-2xl p-6 backdrop:bg-black/50"
<button onclick="this.nextElementSibling.showModal()" class="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9" type="button">Delete photo</button>
<dialog aria-labelledby="ask-title" class="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-white p-6 text-gray-12 shadow-xl backdrop:bg-black/50 dark:(bg-gray-10 text-white)">
  <h3 id="ask-title" class="text-lg font-semibold">Delete this photo?</h3>
  <p class="mt-2 text-gray-8 dark:text-gray-3">You can't get it back.</p>
  <form method="dialog" class="mt-6 flex justify-end gap-3">
    <button class="rounded-lg px-4 py-2 font-semibold hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">Keep it</button>
    <button class="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9">Delete</button>
  </form>
</dialog>
```

- `showModal()` opens it. It's the only JavaScript here.
- A button in `<form method="dialog">` closes it.
- `backdrop:` styles what's behind it. `m-auto` puts it in the middle.
- While it's open, the Tab key stays inside, and Esc closes it. You get that for free.

In React, call it through a `ref`: `dialog.current?.showModal()`.

## A drawer {#drawer}

The same `<dialog>`, at the side and as tall as the screen:

```preview mark="mr-0 ml-auto h-dvh max-h-none w-72"
<button onclick="this.nextElementSibling.showModal()" class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Open the menu</button>
<dialog aria-label="Menu" class="my-0 mr-0 ml-auto h-dvh max-h-none w-72 max-w-[85vw] bg-white p-5 text-gray-12 shadow-xl backdrop:bg-black/50 open:animate-slide-in-right motion-reduce:animate-none dark:(bg-gray-10 text-white)">
  <form method="dialog" class="flex items-center justify-between">
    <p class="text-lg font-bold">Kampot</p>
    <button class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" aria-label="Close"><kb-icon name="close" class="size-5"></kb-icon></button>
  </form>
  <nav class="mt-4 space-y-1 font-medium">
    <a href="#drawer" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">Home</a>
    <a href="#drawer" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">Menu</a>
    <a href="#drawer" class="block rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">Contact</a>
  </nav>
</dialog>
```

`ml-auto mr-0` pushes it to the right. For the left side, write `mr-auto ml-0`, and `animate-slide-in-left`.

## Questions that open {#accordion}

```preview mark="group group-open:rotate-180 list-none"
<div class="max-w-md divide-y divide-gray-3 text-gray-12 dark:(divide-gray-8 text-white)">
  <details name="questions" class="group py-4" open>
    <summary class="flex cursor-pointer list-none items-center justify-between font-semibold">Do you deliver? <kb-icon name="chevron-down" class="size-5 transition group-open:rotate-180"></kb-icon></summary>
    <p class="mt-2 text-gray-8 dark:text-gray-3">Yes, in town, until eight in the evening.</p>
  </details>
  <details name="questions" class="group py-4">
    <summary class="flex cursor-pointer list-none items-center justify-between font-semibold">Can I pay with KHQR? <kb-icon name="chevron-down" class="size-5 transition group-open:rotate-180"></kb-icon></summary>
    <p class="mt-2 text-gray-8 dark:text-gray-3">Yes. Scan the code when you get your order.</p>
  </details>
</div>
```

The same `name` on each means that only one is open at a time. `list-none` takes the browser's little triangle away.

## In a phone app {#react-native}

React Native has no popover and no `<dialog>`. Use its `Modal`:

```tsx title="AskDialog.tsx"
import { Modal, Pressable, Text, View } from 'react-native';

export function AskDialog({ open, onClose, onDelete }: { open: boolean; onClose: () => void; onDelete: () => void }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50 p-4">
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-gray-10">
          <Text className="text-lg font-semibold text-gray-12 dark:text-white">Delete this photo?</Text>
          <Text className="mt-2 text-gray-8 dark:text-gray-3">You can't get it back.</Text>
          <View className="mt-6 flex-row justify-end gap-3">
            <Pressable onPress={onClose} className="rounded-lg px-4 py-3 active:bg-gray-2 dark:active:bg-gray-9">
              <Text className="font-semibold text-gray-12 dark:text-white">Keep it</Text>
            </Pressable>
            <Pressable onPress={onDelete} className="rounded-lg bg-red-7 px-4 py-3 active:bg-red-9">
              <Text className="font-semibold text-white">Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
```

`onRequestClose` is for the back button of an Android phone.
