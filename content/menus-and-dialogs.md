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

```preview mark="m-auto max-w-sm rounded-2xl p-6 open:(visible scale-100 opacity-100)"
<button id="delete" class="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9" type="button">Delete photo</button>
<dialog id="ask" aria-labelledby="ask-title" class="invisible fixed inset-0 z-50 m-auto block h-fit w-[calc(100%-2rem)] max-w-sm scale-95 rounded-2xl bg-white p-6 text-gray-12 opacity-0 shadow-xl transition-[opacity,transform,visibility,overlay] transition-discrete duration-200 open:(visible scale-100 opacity-100) motion-reduce:transition-none backdrop:(bg-black/50 opacity-0 transition-opacity duration-200) open:backdrop:opacity-100 starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none dark:(bg-gray-10 text-white)">
  <span class="grid size-11 place-items-center rounded-full bg-red-2 text-red-8 dark:(bg-red-11 text-red-3)"><kb-icon name="trash" class="size-5"></kb-icon></span>
  <h3 id="ask-title" class="mt-4 text-lg font-semibold">Delete this photo?</h3>
  <p class="mt-2 text-gray-8 dark:text-gray-3">You can't get it back.</p>
  <form method="dialog" class="mt-6 flex justify-end gap-3">
    <button class="rounded-lg px-4 py-2 font-semibold hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" value="keep">Keep it</button>
    <button class="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9" value="delete">Delete</button>
  </form>
</dialog>
<p id="answer" role="status" class="mt-3 text-sm text-gray-8 dark:text-gray-3"></p>
```

```js tab="JavaScript" title="ask.js"
const dialog = document.querySelector('#ask');
const answer = document.querySelector('#answer');

document.querySelector('#delete').addEventListener('click', () => {
  dialog.returnValue = ''; // forget the last answer
  dialog.showModal();
});

// returnValue is the value of the button that closed it. Esc leaves it empty.
dialog.addEventListener('close', () => {
  const yes = dialog.returnValue === 'delete';
  answer.textContent = yes ? 'The photo is gone.' : 'The photo is still here.';
});
```

```ts tab="TypeScript" title="ask.ts"
const dialog = document.querySelector<HTMLDialogElement>('#ask')!;
const answer = document.querySelector('#answer')!;

document.querySelector('#delete')!.addEventListener('click', () => {
  dialog.returnValue = ''; // forget the last answer
  dialog.showModal();
});

// returnValue is the value of the button that closed it. Esc leaves it empty.
dialog.addEventListener('close', () => {
  const yes = dialog.returnValue === 'delete';
  answer.textContent = yes ? 'The photo is gone.' : 'The photo is still here.';
});
```

```tsx tab="React" title="DeletePhoto.tsx"
import { useRef } from 'react';
import { Icon } from 'kbach-icons/react';

export function DeletePhoto({ onDelete }: { onDelete: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9"
      >
        Delete photo
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="ask-title"
        className="invisible fixed inset-0 z-50 m-auto block h-fit w-[calc(100%-2rem)] max-w-sm scale-95 rounded-2xl bg-white p-6 text-gray-12 opacity-0 shadow-xl transition-[opacity,transform,visibility,overlay] transition-discrete duration-200 open:(visible scale-100 opacity-100) motion-reduce:transition-none backdrop:(bg-black/50 opacity-0 transition-opacity duration-200) open:backdrop:opacity-100 starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none dark:(bg-gray-10 text-white)"
      >
        <span className="grid size-11 place-items-center rounded-full bg-red-2 text-red-8 dark:(bg-red-11 text-red-3)">
          <Icon name="trash" className="size-5" />
        </span>
        <h3 id="ask-title" className="mt-4 text-lg font-semibold">
          Delete this photo?
        </h3>
        <p className="mt-2 text-gray-8 dark:text-gray-3">You can't get it back.</p>
        <form method="dialog" className="mt-6 flex justify-end gap-3">
          <button className="rounded-lg px-4 py-2 font-semibold hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)">
            Keep it
          </button>
          <button
            onClick={onDelete}
            className="rounded-lg bg-red-7 px-4 py-2 font-semibold text-white hover:bg-red-8 active:bg-red-9"
          >
            Delete
          </button>
        </form>
      </dialog>
    </>
  );
}
```

- `showModal()` opens it, and a button in `<form method="dialog">` closes it.
- `value` on a button is its answer. The script reads it when the dialog closes, and does your work there.
- `backdrop:` styles what's behind it. `m-auto` puts it in the middle.
- While it's open, the Tab key stays inside, and Esc closes it. You get that for free.
- It fades in and out. [The drawer](#drawer) explains how, and [how to keep the page behind still](#scroll-lock).

[Where does a script go?](/plain-html#scripts)

## A drawer {#drawer}

The same `<dialog>`, at the side and as tall as the screen. It slides in, and out again:

```preview mark="fixed inset-y-0 right-0 left-auto h-dvh block invisible translate-x-full open:(visible translate-x-0)"
<button onclick="this.nextElementSibling.showModal()" class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Open the menu</button>
<dialog
  aria-label="Menu"
  onclick="if (event.target === this) this.close()"
  class="fixed inset-y-0 right-0 left-auto z-50 invisible m-0 block h-dvh max-h-none w-72 max-w-[85vw] translate-x-full bg-white text-gray-12 shadow-xl transition-[transform,visibility,overlay] transition-discrete duration-300 open:(visible translate-x-0) motion-reduce:transition-none backdrop:(bg-black/50 opacity-0 transition-opacity duration-300) open:backdrop:opacity-100 starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none dark:(bg-gray-10 text-white)"
>
  <div class="h-full overflow-y-auto overscroll-contain p-5">
    <form method="dialog" class="flex items-center justify-between">
      <p class="text-lg font-bold">Kampot</p>
      <button class="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)" aria-label="Close"><kb-icon name="close" class="size-5"></kb-icon></button>
    </form>
    <nav class="mt-4 space-y-1 font-medium">
      <a href="#" class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="home" class="size-5 text-gray-7 dark:text-gray-4"></kb-icon> Home</a>
      <a href="#" class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="list" class="size-5 text-gray-7 dark:text-gray-4"></kb-icon> Menu</a>
      <a href="#" class="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"><kb-icon name="phone" class="size-5 text-gray-7 dark:text-gray-4"></kb-icon> Contact</a>
    </nav>
  </div>
</dialog>
```

- `translate-x-full` is its place when it's closed: just past the right edge. `open:translate-x-0` brings it in.
- `block invisible` and `open:visible` hide it in place of the browser, which would take it away at once when it closes. Now it has time to slide out.
- `backdrop:` is the dark part behind it. It fades in everywhere, and out in Chrome and Edge. Other browsers take it away at once.
- The `onclick` closes it with a click beside it. It works because the `<div>` fills the whole drawer, so only a click outside reaches the `<dialog>` itself.

It needs no script: the two `onclick`s are all. In React it's a component:

```tsx title="Drawer.tsx"
import { useRef } from 'react';
import { Icon } from 'kbach-icons/react';

export function Drawer({ links }: { links: { name: string; href: string }[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9"
      >
        Open the menu
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && close()}
        className="fixed inset-y-0 right-0 left-auto z-50 invisible m-0 block h-dvh max-h-none w-72 max-w-[85vw] translate-x-full bg-white text-gray-12 shadow-xl transition-[transform,visibility,overlay] transition-discrete duration-300 open:(visible translate-x-0) motion-reduce:transition-none backdrop:(bg-black/50 opacity-0 transition-opacity duration-300) open:backdrop:opacity-100 starting:open:backdrop:opacity-0 motion-reduce:backdrop:transition-none dark:(bg-gray-10 text-white)"
      >
        <div className="h-full overflow-y-auto overscroll-contain p-5">
          <div className="flex items-center justify-between">
            <p className="text-lg font-bold">Kampot</p>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="grid size-11 place-items-center rounded-lg hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"
            >
              <Icon name="close" className="size-5" />
            </button>
          </div>
          <nav className="mt-4 space-y-1 font-medium">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={close}
                className="flex items-center gap-3 rounded-lg px-3 py-3 hover:bg-gray-2 active:bg-gray-3 dark:(hover:bg-gray-9 active:bg-gray-8)"
              >
                {link.name}
              </a>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
```

For the left side, write `left-0 right-auto`, and `-translate-x-full`.

### The page behind stays still {#scroll-lock}

A dialog doesn't stop the page from scrolling. One line on `<html>` does, for every dialog you have:

```html
<html class="has-[dialog:modal]:overflow-hidden">
```

Where the scrollbar takes up room, as on Windows, the page gets that much wider while the dialog is open.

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

export function AskDialog({
  open,
  onClose,
  onDelete,
}: {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
}) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View className="flex-1 items-center justify-center bg-black/50 p-4">
        <View className="w-full max-w-sm rounded-2xl bg-white p-6 dark:bg-gray-10">
          <Text className="text-lg font-semibold text-gray-12 dark:text-white">
            Delete this photo?
          </Text>
          <Text className="mt-2 text-gray-8 dark:text-gray-3">You can't get it back.</Text>
          <View className="mt-6 flex-row justify-end gap-3">
            <Pressable
              onPress={onClose}
              className="rounded-lg px-4 py-3 active:bg-gray-2 dark:active:bg-gray-9"
            >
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
