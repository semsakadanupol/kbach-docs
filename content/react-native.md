---
title: React Native
description: What's different when you style a phone app, which classes work there, and what to use for the ones that don't.
---

```tsx
<View className="flex-row items-center gap-3 rounded-xl bg-white p-4 dark:bg-gray-10">
  <View className="size-10 rounded-full bg-sky-8" />
  <Text className="text-lg font-semibold text-gray-12 dark:text-white">Sokha</Text>
</View>
```

The names are the same as on the web. The package is `@kbach/react-native`, and it's made for Expo. [Install it](/installation?tab=react-native) first.

## Three things to know {#three-things}

1. **Text goes in a `<Text>`,** and so do its classes. `text-lg` on a `View` does nothing.
2. **A `View` is a column.** For a row, write `flex-row`.
3. **There's no mouse.** Use `active:` on a `Pressable`, not `hover:`.

## What works {#what-works-on-a-phone}

- **Layout:** `flex-*`, `items-*`, `justify-*`, `gap-*`, `absolute`, `top-*`, `z-*`
- **Size and space:** `w-*`, `h-*`, `size-*`, `min-*`, `max-*`, `aspect-*`, `p-*`, `m-*`
- **Look:** `bg-*`, `border-*`, `rounded-*`, `shadow-*`, `opacity-*`
- **Text:** `text-*`, `font-bold` and the other weights, `italic`, `underline`, `uppercase`, `leading-6`
- **Transforms:** `translate-*`, `rotate-*`, `scale-*`, `skew-*`
- **Pictures:** `object-cover`, `object-contain`
- **Variants:** `active:`, `dark:`, `md:` and [a few more](/variants#on-react-native)

A class a phone can't show does nothing, with no error. Every table in these docs marks those **Web only**, and [the VS Code extension](/editor-setup) marks them in your code.

## What to use for the rest {#what-doesnt-work}

| This doesn't work | Do this |
| :-- | :-- |
| `grid` | Rows and columns inside each other |
| `space-y-4`, `divide-y` | `gap-4`, and a border on each child |
| `h-screen` | `flex-1`, or `useWindowDimensions()` |
| `w-fit` | `self-start` |
| `truncate`, `line-clamp-2` | `numberOfLines={2}` on the `Text` |
| `tracking-tight`, `leading-tight` | A size: `tracking-[-0.5px]`, `leading-6` |
| `bg-linear-to-r` | `expo-linear-gradient` |
| `transition`, `animate-*` | `Animated`, or Reanimated |
| `ps-4`, `ms-4` | `pl-4`, `ml-4` |
| `sr-only` | `accessibilityLabel` |
| `group-hover:`, `before:` | State in your code, or one more `View` |
| `ring-2`, `blur-sm` | A border, or `expo-blur` |

## Sizes in brackets {#values-in-brackets}

Use `px` or `rem`: `w-[300px]`, `p-[1.5rem]`. `em`, `vw` and `vh` don't work, and you get a warning in the terminal.

`calc()`, `min()`, `max()` and `clamp()` work for width and height, with a percentage of the parent too: `w-[calc(100%-3rem)]`.

## Fonts {#fonts}

`font-sans`, `font-serif` and `font-mono` do nothing until you [name a font you loaded](/fonts).

## Expo Web {#which-engine-runs}

In a browser, the same app gets real CSS. So **everything** works there, `grid` and `hover:` too. Look at your app on a phone before you decide it's finished.

## If nothing has a style {#warnings}

The Babel plugin is missing, or Metro remembers an old build. See [Troubleshooting](/troubleshooting#react-native-classname-does-nothing).
