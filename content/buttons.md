---
title: Buttons
description: Buttons to copy, in every kind and size, with what each needs for the keyboard, a finger and dark mode.
---

```preview
<div class="flex flex-wrap items-center gap-3">
  <button class="rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white transition hover:bg-indigo-8 focus-visible:(outline-2 outline-offset-2 outline-indigo-6) active:bg-indigo-9" type="button">Save</button>
  <button class="rounded-lg border border-gray-4 bg-white px-4 py-2 font-semibold text-gray-12 transition hover:bg-gray-2 focus-visible:(outline-2 outline-offset-2 outline-indigo-6) active:bg-gray-3 dark:(border-gray-8 bg-gray-10 text-white hover:bg-gray-9 active:bg-gray-8)" type="button">Cancel</button>
</div>
```

Copy one into your page, and change the words. It's the same five things each time:

| Classes | What they do |
| :-- | :-- |
| `px-4 py-2` | Room around the text, with more at the sides |
| `rounded-lg bg-indigo-7 text-white` | The shape and the color |
| `hover:` and `active:` | Darker under the pointer, and darker again when it's pressed |
| `focus-visible:(…)` | A line around it, for people who use the keyboard |
| `transition` | Makes the changes smooth |

## Which kind? {#kinds}

```preview mark="bg-indigo-7 bg-indigo-2 border bg-red-7"
<div class="flex flex-wrap items-center gap-3 font-semibold">
  <button class="rounded-lg bg-indigo-7 px-4 py-2 text-white transition hover:bg-indigo-8 active:bg-indigo-9" type="button">Main</button>
  <button class="rounded-lg bg-indigo-2 px-4 py-2 text-indigo-8 transition hover:bg-indigo-3 active:bg-indigo-4 dark:(bg-indigo-10 text-indigo-2 hover:bg-indigo-9 active:bg-indigo-8)" type="button">Soft</button>
  <button class="rounded-lg border border-gray-4 px-4 py-2 text-gray-12 transition hover:bg-gray-2 active:bg-gray-3 dark:(border-gray-7 text-white hover:bg-gray-9 active:bg-gray-8)" type="button">Outline</button>
  <button class="rounded-lg px-4 py-2 text-gray-12 transition hover:bg-gray-2 active:bg-gray-3 dark:(text-white hover:bg-gray-9 active:bg-gray-8)" type="button">Quiet</button>
  <button class="rounded-lg bg-red-7 px-4 py-2 text-white transition hover:bg-red-8 active:bg-red-9" type="button">Delete</button>
</div>
```

- **Main** is for what people came to do. Use one on a screen, so it stands out.
- **Soft** and **outline** are for the other choices, and **quiet** for those that matter least.
- **Red** is only for what can't be undone.

## Sizes {#sizes}

```preview mark="px-3 py-1.5 text-sm px-4 py-2 px-6 py-3 text-lg"
<div class="flex flex-wrap items-center gap-3 font-semibold text-white">
  <button class="rounded-md bg-indigo-7 px-3 py-1.5 text-sm hover:bg-indigo-8 active:bg-indigo-9" type="button">Small</button>
  <button class="rounded-lg bg-indigo-7 px-4 py-2 hover:bg-indigo-8 active:bg-indigo-9" type="button">Normal</button>
  <button class="rounded-xl bg-indigo-7 px-6 py-3 text-lg hover:bg-indigo-8 active:bg-indigo-9" type="button">Large</button>
</div>
```

> [!TIP] For a finger
> A finger needs about 44 pixels. Add `pointer-coarse:min-h-11`, and the button grows on a touch screen only.

## As wide as its box {#wide}

```preview mark="w-full text-center"
<div class="max-w-sm">
  <button class="w-full rounded-lg bg-indigo-7 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">Create account</button>
</div>
```

`text-center` is needed here: [the reset](/reset) starts a button's text at the left. `w-full sm:w-auto` is wide on a phone only.

## With an icon {#icon}

```preview mark="inline-flex items-center gap-2 size-5"
<div class="flex flex-wrap items-center gap-3">
  <button class="inline-flex items-center gap-2 rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9" type="button">
    <kb-icon name="download" class="size-5"></kb-icon>
    Download
  </button>
  <button class="grid size-11 place-items-center rounded-lg text-gray-12 hover:bg-gray-2 active:bg-gray-3 dark:(text-white hover:bg-gray-9 active:bg-gray-8)" type="button" aria-label="Search">
    <kb-icon name="search" class="size-5"></kb-icon>
  </button>
</div>
```

`<kb-icon>` comes from [Kbach icons](/icons#set-it-up). A button with only an icon needs `aria-label`, or a screen reader has nothing to say.

## Turned off, and busy {#disabled}

```preview mark="disabled:(cursor-not-allowed opacity-50) animate-spin"
<div class="flex flex-wrap items-center gap-3 font-semibold text-white">
  <button disabled class="rounded-lg bg-indigo-7 px-4 py-2 disabled:(cursor-not-allowed opacity-50)" type="button">Save</button>
  <button disabled class="inline-flex items-center gap-2 rounded-lg bg-indigo-7 px-4 py-2 disabled:cursor-wait" type="button">
    <kb-icon name="loader" class="size-5 animate-spin"></kb-icon>
    Saving…
  </button>
</div>
```

`disabled` is an attribute of the button, and `disabled:` is how it looks then. Use it while something is being saved, so nobody presses twice.

## A link that looks like a button {#link}

Does it go to another page? Then it's an `<a>`, with the same classes and `inline-block`:

```html
<a href="/prices" class="inline-block rounded-lg bg-indigo-7 px-4 py-2 font-semibold text-white hover:bg-indigo-8 active:bg-indigo-9">See prices</a>
```

## Write it once {#write-it-once}

You'll use the same button in many places. Don't copy the classes each time.

**In React,** make a component:

```tsx title="Button.tsx"
import { clsx } from 'kbach-react';
import type { ComponentProps } from 'react';

const KINDS = {
  main: `bg-indigo-7 text-white hover:bg-indigo-8 active:bg-indigo-9`,
  outline: `border border-gray-4 text-gray-12 hover:bg-gray-2 active:bg-gray-3`,
  danger: `bg-red-7 text-white hover:bg-red-8 active:bg-red-9`,
};

type Props = ComponentProps<'button'> & { kind?: keyof typeof KINDS };

export function Button({ kind = 'main', className, ...props }: Props) {
  return (
    <button
      type="button"
      className={clsx('rounded-lg px-4 py-2 font-semibold transition disabled:opacity-50', KINDS[kind], className)}
      {...props}
    />
  );
}
```

```tsx
<Button>Save</Button>
<Button kind="danger">Delete</Button>
```

The backticks around the lists matter: [that's how Kbach finds them](/dynamic-classes#lookup-table).

**In plain HTML,** give the list a name with [Compose](/compose), and write `class="btn"`.

## In a phone app {#react-native}

```tsx title="Button.tsx"
import { Pressable, Text } from 'react-native';

export function Button({ title, onPress }: { title: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" className="items-center rounded-xl bg-indigo-7 px-5 py-3 active:bg-indigo-9">
      <Text className="text-base font-semibold text-white">{title}</Text>
    </Pressable>
  );
}
```

The background goes on the `Pressable`, and the text's classes on the `Text`. There's no `hover:` on a phone: `active:` shows the press.
