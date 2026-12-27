---
title: Screen and device
nav: Screen and device
description: Change a style for a bigger screen, dark mode, paper, a finger, or the size of the box around it.
---

```preview mark="sm:grid-cols-3"
<div class="grid grid-cols-1 gap-3 text-center font-medium text-white sm:grid-cols-3">
  <div class="rounded-lg bg-sky-8 py-4">1</div>
  <div class="rounded-lg bg-sky-8 py-4">2</div>
  <div class="rounded-lg bg-sky-8 py-4">3</div>
</div>
```

One column on a phone, three from 640px. A class with no variant is for **every** screen. `sm:` changes it from there **up**. So start with the phone, and add what a bigger screen needs.

## Find the variant you need {#i-want-to}

| When… | Use |
| :-- | :-- |
| The screen is this wide, or wider | `sm:` `md:` `lg:` `xl:` `2xl:` |
| It's narrower | `max-md:` |
| The box around it is this wide | `@md:` |
| It's dark mode | `dark:` |
| People use a finger | `pointer-coarse:` |
| The page is printed | `print:` |
| It's fine to move things | `motion-safe:` |
| A header is held at the top | `stuck:` |

## Screen size {#screen-size}

| Variant | From |
| :-- | :-- |
| `sm:` | 640px, a phone on its side |
| `md:` | 768px, a tablet |
| `lg:` | 1024px, a small laptop |
| `xl:` | 1280px, a laptop |
| `2xl:` | 1536px, a big screen |

- `max-md:hidden` hides something **below** 768px.
- `md:max-xl:flex` is for 768px up to 1280px.
- `min-[900px]:` and `max-[900px]:` take any width.

You can [change these, or add your own](/screens).

> [!WARNING] A common mistake
> `sm:` doesn't mean "on a small screen". It means 640px **and up**. For the phone, write the class with no variant.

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

## Finger or mouse {#pointer}

`pointer-coarse:` is for a finger, `pointer-fine:` for a mouse. `size-9 pointer-coarse:size-11` makes a button big enough to tap.

`any-pointer-coarse:` is also true for a laptop with a mouse **and** a touch screen.

## People's settings {#settings}

| Variant | When it applies |
| :-- | :-- |
| `dark:` | [Dark mode](/dark-mode) is on |
| `motion-safe:` `motion-reduce:` | They're fine with movement, or [asked for less](/transitions-animation#reduced-motion) |
| `contrast-more:` `contrast-less:` | They asked for more, or less, contrast |
| `forced-colors:` `inverted-colors:` | Windows' high contrast mode, or inverted colors |

::support inverted-colors:

## More about the device {#every-variant}

| Variant | When it applies |
| :-- | :-- |
| `print:` | It's printed, or saved as a PDF |
| `portrait:` `landscape:` | The screen is taller than wide, or the other way |
| `rtl:` `ltr:` | The text runs from the right, like Arabic, or from the left |
| `noscript:` | JavaScript is off |
| `supports-grid:` `supports-[display:grid]:` | The browser can do this |
| `starting:` | The moment something appears, to fade it in |

::support starting:

`print:hidden` on a menu keeps it off the paper.

## While scrolling {#scroll-state}

Scroll this box. The bar changes when it's held at the top:

```preview mark="@container-scroll-state stuck:(bg-indigo-6 text-white shadow-lg)"
<div class="h-52 overflow-y-auto rounded-xl bg-gray-2 text-gray-12 dark:(bg-gray-9 text-white)" tabindex="0">
  <p class="p-5">Scroll down</p>
  <div class="sticky top-0 @container-scroll-state">
    <div class="bg-white px-5 py-3 font-semibold transition stuck:(bg-indigo-6 text-white shadow-lg) dark:bg-gray-10">Orders</div>
  </div>
  <div class="space-y-6 p-5"><p>Rice</p><p>Mango</p><p>Pepper</p><p>Coffee</p><p>Tea</p><p>Lime</p><p>Salt</p></div>
</div>
```

`@container-scroll-state` goes on the `sticky` element, and `stuck:` on something **inside** it.

| Variant | `@container-scroll-state` goes on | When it applies |
| :-- | :-- | :-- |
| `stuck:` | The `sticky` element | It's held at an edge |
| `snapped:` | A card in a row that snaps | The row stopped on it |
| `scrollable:` | The box that scrolls | There's more to see |

Each can name a side: `stuck-top:`, `snapped-x:`, `scrollable-bottom:`. To make a row snap, see [Scrolling](/scrolling#scroll-snap).

::support stuck: snapped: scrollable:

Use it for something extra, like a shadow.

## On React Native {#on-react-native}

`dark:` and the screen sizes work. The others do nothing on a phone.
