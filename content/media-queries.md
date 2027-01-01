---
title: Device and settings
nav: Device and settings
description: Change a style for a finger or a mouse, for paper, for dark mode, and for what people choose on their device.
---

```preview mark="dark:bg-gray-10 dark:text-white pointer-coarse:py-4 motion-safe:hover:scale-105"
<button class="rounded-lg bg-white px-5 py-3 font-semibold text-gray-12 shadow-md transition dark:bg-gray-10 dark:text-white pointer-coarse:py-4 motion-safe:hover:scale-105" type="button">Order now</button>
```

Dark in dark mode, taller for a finger, and it grows under the pointer, but only for people who don't mind movement. Each variant asks one question about the device, or about what the person chose on it.

For the width of the screen, see [Responsive design](/responsive-design).

## Find the variant you need {#i-want-to}

| When… | Use |
| :-- | :-- |
| It's dark mode | `dark:` |
| People use a finger | `pointer-coarse:` |
| The page is printed | `print:` |
| It's fine to move things | `motion-safe:` |
| A header is held at the top | `stuck:` |

## Finger or mouse {#pointer}

`pointer-coarse:` is for a finger, `pointer-fine:` for a mouse. `size-9 pointer-coarse:size-11` makes a button big enough to tap.

`any-pointer-coarse:` is also true for a laptop with a mouse **and** a touch screen. `any-pointer-fine:` is the same for a mouse, and `pointer-none:` and `any-pointer-none:` are for a device with no pointer at all, like a TV.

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

```preview mark="@container-scroll-state stuck:(bg-indigo-7 text-white shadow-lg)"
<div class="h-52 overflow-y-auto rounded-xl bg-gray-2 text-gray-12 dark:(bg-gray-9 text-white)" tabindex="0">
  <p class="p-5">Scroll down</p>
  <div class="sticky top-0 @container-scroll-state">
    <div class="bg-white px-5 py-3 font-semibold transition stuck:(bg-indigo-7 text-white shadow-lg) dark:bg-gray-10">Orders</div>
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

Each can name a side: `stuck-top:` and `stuck-bottom:`, `-left:` and `-right:` too, `snapped-x:` and `snapped-y:`, and `scrollable-top:`, `-bottom:`, `-left:` and `-right:`. To make a row snap, see [Scrolling](/scrolling#scroll-snap).

::support stuck: snapped: scrollable:

Use it for something extra, like a shadow.

## On React Native {#on-react-native}

`dark:` and the screen sizes work. The others do nothing on a phone.
