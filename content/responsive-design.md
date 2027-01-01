---
title: Responsive design
description: One page that looks right on a phone, a tablet and a big screen. Start with the phone, and add what a wider screen needs.
---

```preview mark="sm:grid-cols-3"
<div class="grid grid-cols-1 gap-3 text-center font-medium text-white sm:grid-cols-3">
  <div class="rounded-lg bg-sky-8 py-4">1</div>
  <div class="rounded-lg bg-sky-8 py-4">2</div>
  <div class="rounded-lg bg-sky-8 py-4">3</div>
</div>
```

One column on a phone, three from 640px. Choose **Phone** and **Desktop** above it, and watch it change. Every example in these docs that changes with the screen has these buttons.

## Start with the phone {#phone-first}

- A class with **nothing in front** is for every screen.
- `sm:`, `md:` and the others change it **from that width up**.

So you read `text-2xl md:text-4xl` like this: "the text is 2xl. From 768px up, it's 4xl."

> [!WARNING] A common mistake
> `sm:` doesn't mean "on a small screen". It means 640px **and up**. For the phone, write the class with nothing in front.

## The five widths {#screen-size}

| Variant | From | About |
| :-- | :-- | :-- |
| `sm:` | 640px | A phone on its side |
| `md:` | 768px | A tablet |
| `lg:` | 1024px | A small laptop |
| `xl:` | 1280px | A laptop |
| `2xl:` | 1536px | A big screen |

You won't need all five. Most pages change once or twice, at `sm:` or `md:`, and at `lg:`. Add a variant where your page starts to look wrong, not for each device.

### Below a width, or between two {#ranges}

| You want it… | Write |
| :-- | :-- |
| Only below 768px | `max-md:hidden` |
| From 768px up to 1280px | `md:max-xl:flex` |
| From a width of your own | `min-[900px]:flex` |
| Below a width of your own | `max-[900px]:flex` |

[Your screens](/screens) shows how to change the five, or add one.

## What usually changes {#patterns}

### A column becomes a row {#stack}

```preview mark="flex-col sm:flex-row"
<div class="flex flex-col gap-3 text-center text-sm font-medium text-white sm:flex-row">
  <div class="rounded-lg bg-gray-8 px-6 py-4">Picture</div>
  <div class="flex-1 rounded-lg bg-sky-8 py-4">Text</div>
</div>
```

### More columns {#columns}

```preview mark="grid-cols-2 md:grid-cols-4"
<div class="grid grid-cols-2 gap-3 text-center text-sm font-medium text-white md:grid-cols-4">
  <div class="rounded-lg bg-sky-8 py-6">1</div>
  <div class="rounded-lg bg-sky-8 py-6">2</div>
  <div class="rounded-lg bg-sky-8 py-6">3</div>
  <div class="rounded-lg bg-sky-8 py-6">4</div>
</div>
```

If you only want "as many as fit", [`grid-cols-fit-64`](/grid#fit) does it with no variant.

### Something leaves, something else comes {#show-and-hide}

On a phone there's a menu button. From 640px, there's room for the links:

```preview mark="hidden sm:flex sm:hidden"
<nav class="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm font-medium text-gray-12 ring-1 ring-gray-3 dark:(bg-gray-10 text-white ring-gray-8)">
  <span class="text-base font-bold">Kampot</span>
  <div class="hidden gap-6 sm:flex">
    <a href="#">Menu</a>
    <a href="#">Prices</a>
    <a href="#">Contact</a>
  </div>
  <button class="rounded-lg bg-gray-2 px-3 py-2 sm:hidden dark:bg-gray-9" type="button">Menu</button>
</nav>
```

- `hidden sm:flex` shows from 640px.
- `sm:hidden` shows only below it.

[Nav bars](/nav-bars) has one where the button opens a menu.

### Bigger text, more room {#size}

```preview mark="p-4 text-2xl sm:p-8 sm:text-4xl"
<div class="rounded-xl bg-indigo-7 p-4 text-white sm:p-8">
  <p class="text-2xl font-bold tracking-tight sm:text-4xl">Fresh bread, every morning</p>
</div>
```

[`text-fluid-4xl`](/fluid-sizes) grows little by little with the screen, in place of one jump.

## The size of the box, not the screen {#container-queries}

The same card can sit in a wide page and in a narrow sidebar. Mark the box around it with `@container`, and `@xs:` looks at **that box**:

```preview mark="@container @xs:flex-row"
<div class="grid gap-4 md:grid-cols-[1fr_12rem]">
  <div class="@container rounded-xl bg-gray-2 p-4 dark:bg-gray-9">
    <div class="flex flex-col gap-3 @xs:flex-row">
      <div class="h-16 rounded-lg bg-sky-8 @xs:flex-1"></div>
      <div class="h-16 rounded-lg bg-sky-5 @xs:flex-1"></div>
    </div>
  </div>
  <div class="@container rounded-xl bg-gray-2 p-4 dark:bg-gray-9">
    <div class="flex flex-col gap-3 @xs:flex-row">
      <div class="h-16 rounded-lg bg-sky-8 @xs:flex-1"></div>
      <div class="h-16 rounded-lg bg-sky-5 @xs:flex-1"></div>
    </div>
  </div>
</div>
```

The same code twice: side by side where there's room, stacked where there isn't.

These sizes are **smaller** than the screen sizes with the same name:

| Variant | From | Variant | From |
| :-- | :-- | :-- | :-- |
| `@3xs:` | 256px | `@xl:` | 576px |
| `@2xs:` | 288px | `@2xl:` | 672px |
| `@xs:` | 320px | `@3xl:` | 768px |
| `@sm:` | 384px | `@4xl:` | 896px |
| `@md:` | 448px | `@5xl:` | 1024px |
| `@lg:` | 512px | `@6xl:` | 1152px |
|  |  | `@7xl:` | 1280px |

- `@max-md:` is below a size, and `@min-[500px]:` any width.
- For a box in a box, give it a name: `@container/sidebar`, then `@md/sidebar:`.
- `@container-size` measures the height too, for the units `cqh` and `cqb`.

::classes @container @container-size @container-normal

## Look at it on a phone {#test}

- **In your browser:** press F12, then choose the small picture of a phone and a tablet.
- **In the [playground](/playground):** choose **Phone** or **Tablet** under the result.

> [!IMPORTANT] Plain HTML needs one line
> Without this in the `<head>`, a phone shows the page as if it were a computer, very small. React projects have it already.
>
> ```html
> <meta name="viewport" content="width=device-width, initial-scale=1" />
> ```

## On React Native {#on-react-native}

`sm:` to `2xl:`, `max-*` and `min-[…]:` work, by the width of the app's window. They follow when the phone is turned or [a foldable is opened](/react-native#foldables). `@container` is web only.
